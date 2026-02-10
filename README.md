# TaskFlow - Simple Task Manager MVP

A lightweight, fully-functional task management application built with vanilla HTML, CSS, and JavaScript.

## Features

✅ **Core Functionality**
- Add, complete, and delete tasks
- Priority levels (Low, Medium, High)
- Real-time task statistics
- Filter tasks by status and priority

✅ **User Experience**
- Clean, modern UI with gradient design
- Responsive layout (mobile-friendly)
- Smooth animations and transitions
- Persistent storage using localStorage

✅ **Technical Highlights**
- No dependencies - pure vanilla JavaScript
- Object-oriented design with ES6+ features
- Efficient DOM manipulation
- XSS protection with HTML escaping

## Getting Started

### Option 1: Open Locally
Simply open `index.html` in your web browser. No server required!

### Option 2: Local Server
If you prefer to use a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000` in your browser.

## How to Use

1. **Add a Task**: Type your task in the input field, select a priority, and click "Add Task" or press Enter
2. **Complete a Task**: Click the checkbox next to any task
3. **Delete a Task**: Click the trash icon to remove a task
4. **Filter Tasks**: Use the filter buttons to view specific task categories
5. **Track Progress**: View real-time statistics at the top of the page

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Storage

All tasks are stored locally in your browser using localStorage. This means:
- ✅ Your data persists between sessions
- ✅ No server or database needed
- ⚠️ Data is tied to your browser (clearing browser data will delete tasks)

## Project Structure

```
.
├── index.html          # Main HTML structure
├── styles.css          # All styling and responsive design
├── app.js             # JavaScript logic and functionality
└── README.md          # This file
```

## Customization

Feel free to customize:
- **Colors**: Edit CSS variables in `styles.css` under `:root`
- **Features**: Extend the `TaskManager` class in `app.js`
- **Layout**: Modify the HTML structure in `index.html`

## Future Enhancements

Potential features to add:
- Task editing
- Due dates and reminders
- Categories/tags
- Search functionality
- Export/import tasks
- Dark mode toggle
- Task sorting options

## License

This is an MVP project - feel free to use and modify as needed!
