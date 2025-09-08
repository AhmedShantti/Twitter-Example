
document.addEventListener('DOMContentLoaded', () => {

    // Helper function to get the CSRF token from the cookies
    const getCookie = (name) => {
        const cookieValue = document.cookie
            .split('; ')
            .find(row => row.startsWith(name + '='))
            ?.split('=')[1];
        return cookieValue;
    };

    const csrfToken = getCookie('csrftoken');

    // Select the necessary DOM elements once
    const modal = document.querySelector('.js-modal');
    const submitButton = document.querySelector('.js-submit');
    const postTextarea = document.querySelector('.js-post-text');
    const postsContainer = document.getElementById('posts-container');
    
    // --- START OF MODIFIED CODE FOR EVENT DELEGATION ---
    document.addEventListener('click', (e) => {
        // Find the closest ancestor with the '.js-toggle-modal' class,
        // which could be the clicked element itself.
        const toggleButton = e.target.closest('.js-toggle-modal');
        
        // If a toggle button was clicked, toggle the modal's hidden class
        if (toggleButton && modal) {
            e.preventDefault();
            modal.classList.toggle('hidden');
        }
    });
    // --- END OF MODIFIED CODE ---

    // Handle the post submission button click
    if (submitButton && postTextarea && modal && postsContainer) {
        submitButton.addEventListener('click', async (e) => {
            e.preventDefault();

            const text = postTextarea.value.trim();
            if (!text) {
                return false;
            }

            // Update UI state to show submission is in progress
            modal.classList.add('hidden');
            postTextarea.value = '';
            submitButton.disabled = true;
            submitButton.textContent = "Posting!";

            try {
                // Perform the POST request using fetch
                const response = await fetch(postTextarea.dataset.postUrl, {
                    method: 'POST',
                    headers: {
                        'X-CSRFToken': csrfToken,
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({ text: text }).toString()
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // Get the HTML content from the response
                const dataHtml = await response.text();

                // Insert the new post into the container
                postsContainer.insertAdjacentHTML('afterbegin', dataHtml);

                // Reset UI state to success
                submitButton.disabled = false;
                submitButton.textContent = "New Post";
                postTextarea.value = '';

            } catch (error) {
                console.warn("An error occurred:", error);

                // Reset UI state to show an error
                submitButton.disabled = false;
                submitButton.textContent = "Error";
            }
        });
    }
});


// Store the full SVG strings in the global scope
const followSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path fill="currentColor" d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
    </svg>`;

// UPDATED unfollowSVG with a minus sign
const unfollowSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path fill="currentColor" d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2v2H1v-2h8zm6 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
    </svg>`;
    
// Function to set the correct icon on page load
const setInitialIcon = () => {
    const followButton = document.querySelector('.js-follow');
    const iconContainer = followButton?.querySelector('.js-follow-icon');
    
    if (followButton && iconContainer) {
        const action = followButton.dataset.action;
        if (action === "unfollow") {
            iconContainer.innerHTML = unfollowSVG;
        } else {
            iconContainer.innerHTML = followSVG;
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {

    // Helper function to get the CSRF token from the cookies
    const getCookie = (name) => {
        const cookieValue = document.cookie
            .split('; ')
            .find(row => row.startsWith(name + '='))
            ?.split('=')[1];
        return cookieValue;
    };

    const csrfToken = getCookie('csrftoken');
    
    // Use event delegation to handle clicks on the follow button
    document.addEventListener('click', async (e) => {
        const followButton = e.target.closest('.js-follow');

        if (followButton) {
            e.preventDefault();

            // Get data attributes from the clicked button
            const action = followButton.dataset.action;
            const url = followButton.dataset.url;
            const username = followButton.dataset.username;

            // Prepare the data to be sent in the request body
            const formData = new URLSearchParams({
                action: action,
                username: username,
            });

            try {
                // Perform the POST request using fetch
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'X-CSRFToken': csrfToken,
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: formData.toString()
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // Parse the JSON response from the server
                const data = await response.json();

                // Get the elements to update
                const followTextElement = followButton.querySelector('.js-follow-text');
                const iconContainer = followButton.querySelector('.js-follow-icon');
                
                // Update the button text
                if (followTextElement) {
                    followTextElement.textContent = data.wording;
                }

                // Conditionally change the data attribute and the SVG icon
                if (action === "follow") {
                    console.log("DEBUG", "unfollow");
                    followButton.dataset.action = "unfollow";
                    if (iconContainer) {
                        iconContainer.innerHTML = unfollowSVG;
                    }
                } else {
                    console.log("DEBUG", "follow");
                    followButton.dataset.action = "follow";
                    if (iconContainer) {
                        iconContainer.innerHTML = followSVG;
                    }
                }

            } catch (error) {
                console.warn("An error occurred:", error);
            }
        }});
    });

    // Call the function to set the initial icon on page load
    setInitialIcon();



document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll(".like-button");

    buttons.forEach(button => {
        button.addEventListener("click", async (e) => {
            e.preventDefault();
            console.log("clicked");

            const url = button.dataset.url;
            if (!url) {
                console.error("No URL found for this button");
                return;
            }

            try {
                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        "X-CSRFToken": getCookie("csrftoken"),
                        "X-Requested-With": "XMLHttpRequest",
                    },
                });

                if (!response.ok) {
                    console.error("Request failed:", response.status);
                    return;
                }

                const data = await response.json();

                const svg = button.querySelector("svg");
                const count = button.querySelector(".like-count");

                if (data.liked) {
                    svg.setAttribute("fill", "red");
                    svg.setAttribute("stroke", "none");
                } else {
                    svg.setAttribute("fill", "none");
                    svg.setAttribute("stroke", "currentColor");
                }

                if (count) count.textContent = data.count;

            } catch (err) {
                console.error("Error:", err);
            }
        });
    });

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== "") {
            const cookies = document.cookie.split(";");
            for (let cookie of cookies) {
                cookie = cookie.trim();
                if (cookie.startsWith(name + "=")) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});
