const months = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();
let events = [];

// Updated birthdays:
const birthdays = [
  { name: "Ommun's Birthday", month: 1, day: 9 },    // Feb 9
  { name: "Mama's Birthday", month: 2, day: 31 },    // Mar 31
  { name: "Ashok Bhai's Birthday", month: 3, day: 14 }, // Apr 14
  { name: "Baba's Birthday", month: 4, day: 10 },    // May 10
  { name: "Aunty's Birthday", month: 5, day: 1 },    // June 1
  { name: "Gugu's Birthday", month: 7, day: 31 },    // Aug 31
  { name: "Uncle's Birthday", month: 8, day: 5 },    // Sep 5
  { name: "Roja Dii's Birthday", month: 9, day: 25 } // Oct 25
];

// Anniversaries and special days:
const specialDays = [
  { name: "Baba & Mama's Anniversary", month: 1, day: 16 },        // Feb 16
  { name: "Uncle & Aunty's Anniversary", month: 5, day: 3 },       // June 3
  { name: "Gugu Injection's Special Day", month: 6, day: 27 }      // July 27
];

// Utility
function daysUntil(month, day) {
  const today = new Date();
  const currentYear = today.getFullYear();
  let next = new Date(currentYear, month, day);
  if (next < today) next = new Date(currentYear + 1, month, day);
  const diff = Math.ceil((next - today) / (1000 * 60 * 60 * 24));
  return diff;
}

function generateYearRange(start, end) {
  const yearSelect = document.getElementById('year');
  yearSelect.innerHTML = "";
  for(let y = start; y <= end; y++) {
    yearSelect.innerHTML += `<option value="${y}">${y}</option>`;
  }
}

function showCalendar(month, year) {
  currentMonth = month;
  currentYear = year;
  document.getElementById('monthAndYear').innerText = `${monthNames[month]} ${year}`;
  document.getElementById('month').value = month;
  document.getElementById('year').value = year;

  let theadMonth = document.getElementById('thead-month');
  theadMonth.innerHTML = "<tr>" + months.map(day => `<th>${day}</th>`).join('') + "</tr>";

  const firstDay = (new Date(year, month)).getDay();
  const daysInMonth = 32 - new Date(year, month, 32).getDate();
  let calendarBody = document.getElementById('calendar-body');
  calendarBody.innerHTML = "";

  let date = 1;
  for(let i = 0; i < 6; i++) {
    let row = "<tr>";
    for(let j = 0; j < 7; j++) {
      if(i === 0 && j < firstDay) {
        row += "<td></td>";
      } else if(date > daysInMonth) {
        row += "<td></td>";
      } else {
        let thisDayStr = `${year}-${month+1 < 10 ? '0' : ''}${month+1}-${date < 10 ? '0' : ''}${date}`;
        let event = events.find(ev => ev.date === thisDayStr);
        let isBirthday = birthdays.some(bd => bd.month === month && bd.day === date);
        let isSpecial = specialDays.some(ev => ev.month === month && ev.day === date);
        let isToday = date === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
        let isEvent = isBirthday || isSpecial || event;
        let classes = "capsule-cell";
        if (isToday) classes += " active";
        if (isEvent) classes += " event-day";
        row += `<td><div class="${classes}" data-date="${thisDayStr}">${date}</div></td>`;
        date++;
      }
    }
    row += "</tr>";
    calendarBody.innerHTML += row;
  }

  // Add click listeners for flower effect to event-day cells
  document.querySelectorAll('.event-day.capsule-cell').forEach(cell => {
    cell.onclick = (e) => {
      const rect = e.target.getBoundingClientRect();
      createFlowerPetals(rect.left + rect.width/2, rect.top + rect.height/4);
    };
  });
}

function previous() {
  if(currentMonth === 0) {
    currentMonth = 11;
    currentYear--;
  } else {
    currentMonth--;
  }
  showCalendar(currentMonth, currentYear);
  displayReminders();
}

function next() {
  if(currentMonth === 11) {
    currentMonth = 0;
    currentYear++;
  } else {
    currentMonth++;
  }
  showCalendar(currentMonth, currentYear);
  displayReminders();
}

function jump() {
  let month = parseInt(document.getElementById('month').value);
  let year = parseInt(document.getElementById('year').value);
  showCalendar(month, year);
  displayReminders();
}

function addEvent() {
  const date = document.getElementById('eventDate').value;
  const title = document.getElementById('eventTitle').value;
  const description = document.getElementById('eventDescription').value;
  if(date && title) {
    events.push({date, title, description});
    displayReminders();
    showCalendar(currentMonth, currentYear);
  }
}

// Reminders: show only future events, sort by soonest
function displayReminders() {
  const reminderList = document.getElementById('reminderList');
  reminderList.innerHTML = "";

  // Merge, calculate and cut past/recent dates
  const allEvents = [
    ...birthdays.map(bd => ({...bd, type: "Birthday"})),
    ...specialDays.map(ev => ({...ev, type: "Special"}))
  ];
  const upcoming = allEvents
    .map(ev => {
      const diffDays = daysUntil(ev.month, ev.day);
      return {...ev, daysLeft: diffDays};
    })
    .filter(ev => ev.daysLeft > 0)
    .sort((a,b) => a.daysLeft - b.daysLeft);

  upcoming.forEach(ev => {
    let label = ev.type === "Birthday" ? "Birthday" : ev.type === "Special" ? "Special Day" : "Anniversary";
    reminderList.innerHTML += `<li>
      <strong>${ev.name}</strong> (${label}) - in ${ev.daysLeft} day${ev.daysLeft === 1 ? '' : 's'}
    </li>`;
  });

  // Show user events only if upcoming
  events.filter(ev => new Date(ev.date) > new Date()).forEach((ev, i) => {
    reminderList.innerHTML += `<li>
      <strong>${ev.title}</strong> - ${ev.description} on ${ev.date}
      <button onclick="deleteEvent(${i})">Delete</button>
    </li>`;
  });
}

function deleteEvent(i) {
  events.splice(i, 1);
  displayReminders();
  showCalendar(currentMonth, currentYear);
}

// Petal Animation!
function createFlowerPetals(x, y) {
  const numPetals = 15;
  for (let i = 0; i < numPetals; i++) {
    const petal = document.createElement('div');
    petal.classList.add('flower-petal');
    document.body.appendChild(petal);
    const offsetX = (Math.random() - 0.5) * 40;
    petal.style.left = (x + offsetX) + 'px';
    petal.style.top = y + 'px';
    const duration = 2500 + Math.random() * 1500;
    petal.style.animationDuration = duration + 'ms';
    petal.style.animationDelay = (Math.random() * 500) + 'ms';
    petal.addEventListener('animationend', () => {
      petal.remove();
    });
  }
}

window.onload = function() {
  document.getElementById('month').innerHTML = monthNames.map((m, i) => `<option value="${i}">${m}</option>`).join('');
  generateYearRange(1970, 2100);
  showCalendar(currentMonth, currentYear);
  displayReminders();
};
