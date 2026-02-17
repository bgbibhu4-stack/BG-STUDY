// DOM Elements
const fileInput = document.getElementById('file-upload');
const contentGrid = document.getElementById('content-grid');
const viewerContainer = document.getElementById('viewer-container');
const viewerTitle = document.getElementById('viewer-title');
const viewerType = document.getElementById('viewer-type');
const themeToggle = document.getElementById('theme-toggle');

// State
let uploadedFiles = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    renderLibrary();
});

// Theme Handling
themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
});

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

// Navigation
window.showSection = function (sectionId) {
    document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
    document.getElementById(sectionId).classList.remove('hidden');

    // Stop video if switching away from viewer
    if (sectionId !== 'viewer') {
        viewerContainer.innerHTML = '';
    }
};

// File Upload
fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);

    files.forEach(file => {
        const fileObj = {
            id: Date.now() + Math.random(),
            name: file.name,
            type: file.type,
            url: URL.createObjectURL(file), // Create a blob URL
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
        };
        uploadedFiles.push(fileObj);
    });

    renderLibrary();
    // Wrap to prevent UI blocking
    setTimeout(() => {
        if (uploadedFiles.length > 0) {
            // Optional: Save metadata to local storage? 
            // Note: Blob URLs are session-only. Real persistence requires IndexDB or Backend.
        }
    }, 0);
});

// Render Library
function renderLibrary() {
    contentGrid.innerHTML = '';

    if (uploadedFiles.length === 0) {
        contentGrid.innerHTML = `
            <div class="col-span-full flex flex-col items-center justify-center p-12 opacity-50 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
                <i class="fa-solid fa-cloud-arrow-up text-6xl mb-4 text-gray-400"></i>
                <h3 class="text-xl font-medium text-gray-500">Your library is empty</h3>
                <p class="text-gray-400">Upload documents or videos to get started</p>
            </div>
        `;
        return;
    }

    uploadedFiles.forEach(file => {
        const card = document.createElement('div');
        card.className = 'bg-white dark:bg-surface rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 group cursor-pointer animate-fade-in';
        card.onclick = () => openFile(file.id);

        let icon = 'fa-file';
        let color = 'text-gray-500';
        let thumbnail = '';

        if (file.type.includes('video')) {
            icon = 'fa-file-video';
            color = 'text-red-500';
        } else if (file.type.includes('image')) {
            icon = 'fa-file-image';
            color = 'text-blue-500';
            thumbnail = `<div class="h-32 w-full bg-cover bg-center" style="background-image: url('${file.url}')"></div>`;
        } else if (file.type.includes('pdf')) {
            icon = 'fa-file-pdf';
            color = 'text-red-600';
        }

        const previewConfig = thumbnail ? thumbnail : `
            <div class="h-32 w-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <i class="fa-solid ${icon} text-5xl ${color}"></i>
            </div>
        `;

        card.innerHTML = `
            ${previewConfig}
            <div class="p-4">
                <h3 class="font-semibold text-gray-800 dark:text-gray-200 truncate" title="${file.name}">${file.name}</h3>
                <div class="flex justify-between items-center mt-2 text-xs text-gray-400">
                    <span>${file.size}</span>
                    <span class="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded capitalize">${file.type.split('/')[0]}</span>
                </div>
            </div>
            <div class="h-1 w-0 bg-primary group-hover:w-full transition-all duration-300"></div>
        `;

        contentGrid.appendChild(card);
    });
}

// Open File in Viewer
function openFile(id) {
    const file = uploadedFiles.find(f => f.id === id);
    if (!file) return;

    viewerTitle.textContent = file.name;
    viewerType.textContent = file.type;
    viewerContainer.innerHTML = ''; // Clear previous

    if (file.type.includes('video')) {
        const video = document.createElement('video');
        video.src = file.url;
        video.controls = true;
        video.className = 'w-full h-full max-h-[80vh] outline-none';
        video.autoplay = true;
        viewerContainer.appendChild(video);
    }
    else if (file.type.includes('image')) {
        const img = document.createElement('img');
        img.src = file.url;
        img.className = 'max-w-full max-h-[80vh] object-contain';
        viewerContainer.appendChild(img);
    }
    else if (file.type.includes('pdf')) {
        const embed = document.createElement('embed');
        embed.src = file.url;
        embed.type = 'application/pdf';
        embed.className = 'w-full h-[80vh]';
        viewerContainer.appendChild(embed);

        // Mobile fallback link for PDF
        // Because embeds are tricky on some mobile browsers
        const fallback = document.createElement('div');
        fallback.className = "text-center hidden md:hidden";
        fallback.innerHTML = `<a href="${file.url}" target="_blank" class="text-primary underline">Open PDF</a>`;
        viewerContainer.appendChild(fallback);
    }
    else {
        viewerContainer.innerHTML = `
            <div class="text-center p-10">
                <i class="fa-solid fa-triangle-exclamation text-yellow-500 text-5xl mb-4"></i>
                <p class="text-xl">Preview not available.</p>
                <a href="${file.url}" download="${file.name}" class="mt-4 inline-block bg-primary text-white px-6 py-2 rounded-lg">Download File</a>
            </div>
        `;
    }

    showSection('viewer');
}
