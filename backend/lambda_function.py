import os,json,uuid,base64,urllib.request,urllib.parse
import boto3
from boto3.dynamodb.conditions import Key
from decimal import Decimal
from datetime import date

db=boto3.resource('dynamodb').Table(os.environ['TABLE_NAME'])
ai=boto3.client('bedrock-runtime')



def response(data,status=200):
    return {'statusCode':status,'headers':{'Content-Type':'application/json'},'body':json.dumps(data,default=lambda x: float(x) if isinstance(x,Decimal) else str(x))}

def generate(prompt):
    result=ai.converse(modelId=os.environ['MODEL_ID'],messages=[{'role':'user','content':[{'text':prompt}]}],inferenceConfig={'maxTokens':1800,'temperature':0.3})
    return ''.join(x.get('text','') for x in result['output']['message']['content'])

def records(kind):
    result=db.query(KeyConditionExpression=Key('kind').eq(kind)); items=result['Items']
    while 'LastEvaluatedKey' in result:
        result=db.query(KeyConditionExpression=Key('kind').eq(kind),ExclusiveStartKey=result['LastEvaluatedKey']); items.extend(result['Items'])
    return items

def save(kind,data):
    item={**data,'kind':kind,'id':str(uuid.uuid4())}; db.put_item(Item=item); return item

def jobs(q):
    keyword=q.get('keyword','IT'); location=q.get('location','Boston')
    params=urllib.parse.urlencode({'app_id':os.environ['ADZUNA_APP_ID'],'app_key':os.environ['ADZUNA_APP_KEY'],'what':keyword+' internship','where':location,'results_per_page':15})
    with urllib.request.urlopen('https://api.adzuna.com/v1/api/jobs/us/search/1?'+params,timeout=8) as r: data=json.load(r)
    return [{'title':j['title'],'company':j['company']['display_name'],'location':j['location']['display_name'],'url':j['redirect_url']} for j in data['results']]

def lambda_handler(event,context):
    try:
        method=event['requestContext']['http']['method']; path=event['rawPath'].strip('/').split('/'); route=path[0]
        raw=event.get('body') or '{}'
        if event.get('isBase64Encoded'): raw=base64.b64decode(raw).decode()
        body=json.loads(raw,parse_float=Decimal); q=event.get('queryStringParameters') or {}
        if not isinstance(body,dict): return response({'error':'Expected JSON object'},400)
        if len(raw)>20000: return response({'error':'Input too long'},400)
        if route in ('assignments','flashcards'):
            if route=='flashcards' and path[1:]==['generate'] and method=='POST':
                notes=body.get('notes','').strip()
                if not notes: return response({'error':'Notes required'},400)
                return response({'answer':generate('Create question and answer flashcards from these notes:\n'+notes)})
            if method=='GET' and len(path)==1: return response(records(route))
            fields=['title','course','due','status'] if route=='assignments' else ['question','answer']
            if method=='POST' and len(path)==1:
                if not all(str(body.get(k,'')).strip() for k in fields): return response({'error':'Missing fields'},400)
                return response(save(route,{k:str(body[k]) for k in fields}),201)
            
            if route=='assignments' and len(path)==2:
                key={'kind':route,'id':path[1]}
                if method=='DELETE': db.delete_item(Key=key); return response({'deleted':True})
                if method=='PUT':
                    item=db.get_item(Key=key).get('Item')
                    if not item: return response({'error':'Not found'},404)
                    item.update({k:str(body[k]) for k in fields if k in body}); db.put_item(Item=item); return response(item)
        
        
        if route=='internships':
            if method=='GET' and len(path)==1: return response(jobs(q))
            if path[1:]==['save']:
                if method=='GET': return response(records('internships'))
                if method=='POST':
                    fields=['title','company','location','url']
                    if not all(body.get(k) for k in fields): return response({'error':'Missing fields'},400)
                    return response(save('internships',{k:str(body[k]) for k in fields}),201)
       
        if method=='POST' and route in ('study-plan','ai-assistant'):
            prompt=body.get('prompt','').strip()
            if not prompt: return response({'error':'Prompt required'},400)
            if route=='study-plan': prompt='Today is '+str(date.today())+'. Create a realistic daily study schedule with breaks. Student request: '+prompt+'\nAssignments: '+json.dumps(records('assignments'),default=str)
            else: prompt='You are Beacon AI, an academic assistant. Explain clearly and do not invent facts or job listings. '+prompt
            return response({'answer':generate(prompt)})
        return response({'error':'Route not found'},404)
    
    
    except (ValueError,TypeError,AttributeError): return response({'error':'Invalid input'},400)
    except Exception as e:
        print(type(e).__name__,str(e) if not isinstance(e,urllib.error.HTTPError) else e.code)
        return response({'error':'Service failed. Check Lambda logs and configuration.'},502)
