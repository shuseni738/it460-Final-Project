# BeaconIQ
IT460 final project. Jianna: assignments and flashcards. Shahzaib: internships and AI.

## Deploy in us-east-1
1. DynamoDB: create BeaconIQData, partition key `kind` (String), sort key `id` (String), on-demand capacity.
2. Lambda: create BeaconIQBackend, Python 3.12 or newer, handler lambda_function.lambda_handler, timeout 28 seconds, memory 256 MB. Paste backend/lambda_function.py. Keep Lambda outside a VPC for internet access.
3. Set Lambda environment variables TABLE_NAME=BeaconIQData, MODEL_ID=amazon.nova-lite-v1:0 (or a supported Converse model ID available to your account), ADZUNA_APP_ID and ADZUNA_APP_KEY from developer.adzuna.com. Never commit credentials. Test Bedrock in its playground first; some accounts require additional access or inference profile IDs.
4. Attach the scoped IAM policy in backend/permissions.json to the Lambda execution role after replacing ACCOUNT_ID. If using a different model or inference profile, adjust the Bedrock resources. Keep AWSLambdaBasicExecutionRole for logs.
5. API Gateway: create HTTP API, integrate BeaconIQBackend with payload format 2.0. Add all routes listed in notes/api-endpoints.md (omit query strings from route names). Create $default stage with auto deploy. Copy invoke URL into frontend/api.js without trailing slash.
6. S3: create a uniquely named bucket, upload the four frontend files, enable static website hosting with index.html. For a temporary public demo only, permit public GetObject on these static files and configure bucket-level public access settings as necessary; never upload secrets. Prefer private S3 with CloudFront for HTTPS. Configure API Gateway CORS with the exact frontend origin, methods GET, POST, PUT, DELETE, OPTIONS, and header content-type. Deploy changes.
7. Test each feature. Verify DynamoDB items, Bedrock output and live Adzuna results. Generated flashcards are displayed as text and can be saved individually with the manual form.

## Important limitations
This is a single shared classroom demo, not a multi-user authenticated application. Anyone with access to the API can read/change demo data or trigger paid AI requests. Use non-sensitive test data only, restrict access (e.g. add Cognito JWT authorization and frontend sign-in before public use), set API throttling and AWS budget alerts, and remove the demo resources after grading. Budget alerts are not spending caps. No deployment or live service verification has been performed. Adzuna credentials and account permissions are required. Follow Adzuna attribution and usage terms.

## Local preview
Open a terminal in frontend and run `python -m http.server 8000`, then visit http://localhost:8000. The UI works for navigation; API features require deployment and CORS allowing this origin for local testing.
