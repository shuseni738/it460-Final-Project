// Get the academic hub and profile buttons

const hubButton = document.getElementById('hubButton');
const hubMenu = document.getElementById('hubMenu');

const profileButton = document.getElementById('profileButton');
const profileMenu = document.getElementById('profileMenu');


// Open and close the academic hub dropdown

hubButton.addEventListener('click', function () {
    hubMenu.hidden = !hubMenu.hidden;
    profileMenu.hidden = true;
});


// Open and close the student profile dropdown

profileButton.addEventListener('click', function () {
    profileMenu.hidden = !profileMenu.hidden;
    hubMenu.hidden = true;
});


// Close the dropdowns when clicking outside of them

document.addEventListener('click', function (event) {

    if (!event.target.closest('.dropdown')) {
        hubMenu.hidden = true;
        profileMenu.hidden = true;
    }

});


// Close the academic hub after selecting a page

hubMenu.querySelectorAll('button').forEach(function (button) {

    button.addEventListener('click', function () {
        hubMenu.hidden = true;
    });

});


// Get the student profile form and its input fields

const profileForm = document.getElementById('profileForm');

const studentName = document.getElementById('studentName');
const studentUniversity = document.getElementById('studentUniversity');
const studentMajor = document.getElementById('studentMajor');
const studentGraduation = document.getElementById('studentGraduation');

const profileStatus = document.getElementById('profileStatus');


// Load previously saved student information

function loadProfile() {

    const savedProfile = localStorage.getItem('beaconProfile');

    if (savedProfile) {

        const profile = JSON.parse(savedProfile);

        studentName.value = profile.name;
        studentUniversity.value = profile.university;
        studentMajor.value = profile.major;
        studentGraduation.value = profile.graduation;

    }

}


// Save the student's information in the browser

profileForm.addEventListener('submit', function (event) {

    event.preventDefault();

    const profile = {
        name: studentName.value,
        university: studentUniversity.value,
        major: studentMajor.value,
        graduation: studentGraduation.value
    };

    localStorage.setItem('beaconProfile', JSON.stringify(profile));

    profileStatus.textContent = 'Profile saved successfully!';

});


// Load the profile whenever the website opens

loadProfile();
// PERSONALIZED STUDENT DASHBOARD
// Updates the dashboard using the student's saved profile.

function updateDashboard() {

    const savedProfile = localStorage.getItem('beaconProfile');

    // Keep the original dashboard if no profile has been saved.

    if (!savedProfile) {
        return;
    }

    const profile = JSON.parse(savedProfile);

    // Get the student's first name.

    const firstName = profile.name.trim().split(' ')[0];

    const name = firstName.charAt(0).toUpperCase()
        + firstName.slice(1);

    // Update the dashboard title with the student's name.

    document.getElementById('dashboardTitle').textContent =
        name ? name + "'s Dashboard" : 'My Dashboard';

    // Display a personalized welcome message.

    document.getElementById('studentWelcome').textContent =
        name ? 'Welcome back, ' + name + '!' : '';

    // Display the student's academic information.

    document.getElementById('studentDetails').textContent =
        [
            profile.university,
            profile.major,
            profile.graduation
                ? 'Class of ' + profile.graduation : ''
        ].filter(Boolean).join(' | ');

    // Replace the profile icon with the student's first initial.

    if (name) {
        document.getElementById('profileButton').textContent =
            name.charAt(0);
    }
}

// Update the dashboard whenever the student saves their profile.

profileForm.addEventListener('submit', function (event) {

    event.preventDefault();

    updateDashboard();

});

// Keep the personalized dashboard after refreshing the website.

updateDashboard();