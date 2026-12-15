
/* =================================
   BeaconIQ - Assignment Calendar
================================= */

const calendar$ = id => document.getElementById(id);

let calendarDate = new Date();
let selectedCalendarDate = '';

function calendarDateKey(date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}

function setupAssignmentCalendar() {
    const list = calendar$('assignmentList');

    if (!list || calendar$('calendarPanel')) return;

    const controls = document.createElement('div');
    controls.className = 'calendar-toggle';

    const listBtn = document.createElement('button');
    listBtn.textContent = 'List View';
    listBtn.type = 'button';

    const calendarBtn = document.createElement('button');
    calendarBtn.textContent = 'Calendar View';
    calendarBtn.type = 'button';

    controls.append(listBtn, calendarBtn);

    const panel = document.createElement('div');
    panel.id = 'calendarPanel';
    panel.className = 'calendar-panel';
    panel.hidden = true;

    const navigation = document.createElement('div');
    navigation.className = 'calendar-navigation';

    const previous = document.createElement('button');
    previous.textContent = '← Previous';
    previous.type = 'button';

    const next = document.createElement('button');
    next.textContent = 'Next →';
    next.type = 'button';

    const monthTitle = document.createElement('h3');

    navigation.append(previous, monthTitle, next);

    const weekdays = document.createElement('div');
    weekdays.className = 'calendar-weekdays';

    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        .forEach(day => {
            const heading = document.createElement('div');
            heading.textContent = day;
            weekdays.append(heading);
        });

    const grid = document.createElement('div');
    grid.className = 'calendar-grid';

    const details = document.createElement('div');
    details.className = 'calendar-details';

    panel.append(navigation, weekdays, grid, details);

    list.parentNode.insertBefore(controls, list);
    list.parentNode.insertBefore(panel, list);

    function getCalendarAssignments() {
        return Array.from(list.querySelectorAll('.record')).map(card => {
            const title = card.querySelector('h3')?.textContent || '';
            const description = card.querySelector('p')?.textContent || '';
            const match = description.match(/Due\s+(\d{4}-\d{2}-\d{2})/i);
            const status = description.split('|').pop()?.trim() || 'Pending';
            const course = description.split('|')[0]?.trim() || '';

            return match ? {
                title,
                course,
                due: match[1],
                status
            } : null;
        }).filter(Boolean);
    }

    function renderDetails() {
        details.replaceChildren();

        const heading = document.createElement('h3');
        heading.textContent = selectedCalendarDate
            ? `Assignments for ${selectedCalendarDate}`
            : 'Select a date';

        details.append(heading);

        const items = getCalendarAssignments().filter(
            a => a.due === selectedCalendarDate
        );

        if (!items.length) {
            const empty = document.createElement('p');
            empty.textContent = 'No assignments due on this date.';
            details.append(empty);
            return;
        }

        items.forEach(a => {
            const item = document.createElement('article');
            item.className = 'calendar-assignment';

            const title = document.createElement('strong');
            title.textContent = a.title;

            const description = document.createElement('p');
            description.textContent = `${a.course} | ${a.status}`;

            item.append(title, description);
            details.append(item);
        });
    }

    function renderCalendar() {
        grid.replaceChildren();

        monthTitle.textContent = calendarDate.toLocaleDateString(
            'en-US',
            { month: 'long', year: 'numeric' }
        );

        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const assignments = getCalendarAssignments();

        for (let i = 0; i < firstDay; i++) {
            const blank = document.createElement('div');
            blank.className = 'calendar-day empty';
            grid.append(blank);
        }

        for (let day = 1; day <= totalDays; day++) {
            const key = calendarDateKey(new Date(year, month, day));
            const items = assignments.filter(a => a.due === key);

            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'calendar-day';
            cell.textContent = day;

            if (key === selectedCalendarDate) {
                cell.classList.add('selected');
            }

            if (items.length) {
                cell.classList.add('has-assignments');

                const count = document.createElement('small');
                count.textContent = `${items.length} assignment(s)`;
                cell.append(count);
            }

            if (items.some(a => a.status === 'Completed')) {
                cell.classList.add('has-completed');
            }

            if (items.some(a =>
                a.status !== 'Completed' &&
                key < calendarDateKey(new Date())
            )) {
                cell.classList.add('has-overdue');
            }

            cell.onclick = () => {
                selectedCalendarDate = key;
                renderCalendar();
            };

            grid.append(cell);
        }

        renderDetails();
    }

    listBtn.onclick = () => {
        panel.hidden = true;
        list.hidden = false;
    };

    calendarBtn.onclick = () => {
        list.hidden = true;
        panel.hidden = false;
        renderCalendar();
    };

    previous.onclick = () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    };

    next.onclick = () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    };

    selectedCalendarDate = calendarDateKey(new Date());

    // Refresh the calendar when the assignment list changes.
    new MutationObserver(() => {
        if (!panel.hidden) renderCalendar();
    }).observe(list, { childList: true, subtree: true });

    renderCalendar();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAssignmentCalendar);
} else {
    setupAssignmentCalendar();
}
