function logout() {
  window.location.href = "login.html";
}

function updateStatus(taskId, button) {
  const popup = document.createElement('div');
  popup.className = 'status-popup';

  const select = document.createElement('select');
  ['To do', 'In progress', 'Completed'].forEach(status => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status;
    select.appendChild(option);
  });
  popup.appendChild(select);

  const confirmBtn = document.createElement('button');
  confirmBtn.textContent = 'Update';
  confirmBtn.onclick = async () => {
    const newStatus = select.value;

    const statusSpan = button.parentElement.querySelector('span');
    statusSpan.textContent = newStatus;

    try {
      const response = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        const msg = await response.text();
        console.error("Failed to update status:", msg);
        alert("❌ Failed to update status.");
      } else {
        console.log("✅ Status updated!");
        location.reload();
      }
    } catch (err) {
      console.error("Network error:", err);
      alert("⚠️ Network error while updating status.");
    }

    document.body.removeChild(popup);
  };
  popup.appendChild(confirmBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Cancel';
  cancelBtn.onclick = () => document.body.removeChild(popup);
  popup.appendChild(cancelBtn);

  document.body.appendChild(popup);
}

document.addEventListener("DOMContentLoaded", () => {
  const employeeName = "Wissam"; 

  fetch(`/api/tasks/employee/${employeeName}`)
    .then(res => res.json())
    .then(tasks => {
      const container = document.querySelector('.employee-container');

      tasks.forEach(task => {
        const taskHTML = `
          <div class="task-card">
            <p><strong>Task:</strong> ${task.title}</p>
            <p><strong>Description:</strong> ${task.description}</p>
            <p><strong>Status:</strong> <span>${task.status}</span></p>
            <p><strong>Assigned by:</strong> ${task.assignedBy || "Manager"}</p>
            <button class="update-btn" onclick="updateStatus('${task._id}', this)">Update status</button>
          </div>
        `;
        container.insertAdjacentHTML("beforeend", taskHTML);
      });
    })
    .catch(err => {
      console.error("Error loading tasks:", err);
    });

  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteButton = document.getElementById("change-quote-btn");

async function loadQuote() {
  quoteButton.disabled = true; 
  quoteButton.classList.add("disabled"); 

  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";

  try {
    const timestamp = Date.now();
    const res = await fetch(`https://api.allorigins.win/raw?url=https://zenquotes.io/api/random&t=${timestamp}`);
    const data = await res.json();
    quoteText.textContent = `"${data[0].q}"`;
    quoteAuthor.textContent = `— ${data[0].a}`;
  } catch (err) {
    quoteText.textContent = `"Believe in yourself."`;
    quoteAuthor.textContent = `— Fallback Quote`;
    console.error("Quote fetch failed:", err);
  }

  setTimeout(() => {
    quoteButton.disabled = false;
    quoteButton.classList.remove("disabled");
  }, 2000);
}

  loadQuote(); 

  if (quoteButton) {
    quoteButton.addEventListener("click", loadQuote);
  }
});
