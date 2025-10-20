let input = document.getElementById('inputBox');
let buttons = document.querySelectorAll('.button');
let themeToggles = document.querySelectorAll('.theme-btn');
let calculator = document.querySelector('.calculator');
let body = document.body;

let string = "";
const MAX_DISPLAY_LENGTH = 15; // Limit to prevent overflow

// Function to update input display, handles large numbers
function updateDisplay(value) {
    let displayValue = String(value);
    if (displayValue.length > MAX_DISPLAY_LENGTH) {
        // Use exponential notation for very large or very small numbers
        // Check if it's an integer first to avoid .000e+X for whole numbers
        if (Number.isInteger(parseFloat(displayValue))) {
            input.value = parseFloat(displayValue).toExponential(MAX_DISPLAY_LENGTH - 6); // e.g., 1.234e+10
        } else {
            // For floats, try to preserve some decimal places
            input.value = parseFloat(displayValue).toPrecision(MAX_DISPLAY_LENGTH - 2); // e.g., 1.2345e+10
        }
        if (input.value.length > MAX_DISPLAY_LENGTH) { // Fallback if toPrecision is still too long
             input.value = parseFloat(displayValue).toExponential(MAX_DISPLAY_LENGTH - 6);
        }
    } else {
        input.value = displayValue;
    }
}


// Theme Switching Logic
function applyTheme(theme) {
    body.className = ''; // Clear existing themes
    body.classList.add(theme + '-theme');

    themeToggles.forEach(btn => btn.classList.remove('active'));
    document.getElementById(theme + '-theme-btn').classList.add('active');

    localStorage.setItem('calculatorTheme', theme); // Save theme preference
}

// Load theme on startup
const savedTheme = localStorage.getItem('calculatorTheme') || 'dark'; // Default to dark
applyTheme(savedTheme);


themeToggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const theme = e.target.id.replace('-theme-btn', '');
        applyTheme(theme);
    });
});


// Ripple Effect Function
function createRipple(event) {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - (button.getBoundingClientRect().left + radius)}px`;
    circle.style.top = `${event.clientY - (button.getBoundingClientRect().top + radius)}px`;
    circle.classList.add('ripple');

    const ripple = button.getElementsByClassName('ripple')[0];

    if (ripple) {
        ripple.remove();
    }

    button.appendChild(circle);
}


// Button Click Logic
buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        createRipple(e); // Add ripple effect on click

        const value = e.target.dataset.value || e.target.innerHTML;
        const action = e.target.dataset.action;

        if (action === 'calculate') {
            try {
                // Use a safer eval or a math library for production
                let result = eval(string);
                // Fix for floating point inaccuracies
                if (typeof result === 'number' && !Number.isInteger(result)) {
                    result = parseFloat(result.toFixed(10)); // Limit to 10 decimal places
                }
                string = result.toString();
                updateDisplay(string);
            } catch (error) {
                string = "";
                updateDisplay("Error");
            }
        } else if (action === 'clear') {
            string = "";
            updateDisplay(string);
        } else if (action === 'delete') {
            string = string.substring(0, string.length - 1);
            updateDisplay(string);
        } else {
            string += value;
            updateDisplay(string);
        }
    });
});


// Keyboard Support
document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (key >= '0' && key <= '9' || key === '.') {
        string += key;
        updateDisplay(string);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        string += key;
        updateDisplay(string);
    } else if (key === '%' || key === '(' || key === ')') { // Add parenthesis support
        string += key;
        updateDisplay(string);
    } else if (key === 'Enter' || key === '=') {
        try {
            let result = eval(string);
            if (typeof result === 'number' && !Number.isInteger(result)) {
                result = parseFloat(result.toFixed(10));
            }
            string = result.toString();
            updateDisplay(string);
        } catch (error) {
            string = "";
            updateDisplay("Error");
        }
        e.preventDefault(); // Prevent default 'Enter' key behavior (e.g., form submission)
    } else if (key === 'Backspace') {
        string = string.substring(0, string.length - 1);
        updateDisplay(string);
    } else if (key === 'Escape') { // Clear on Escape
        string = "";
        updateDisplay(string);
    }
});

// Initial display setup
updateDisplay(string);