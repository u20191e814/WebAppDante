
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const icon = document.querySelector('.header-actions button:last-child i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}