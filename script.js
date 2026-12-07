
const password = document.getElementById("password");
const strength = document.getElementById("strength");
const barFill = document.getElementById("barFill");
const feedback = document.getElementById("feedback");

document.getElementById("checkBtn").addEventListener("click", checkPassword);

function checkPassword() {
  const value = password.value;
  let score = 0;
  let tips = [];

  if (value.length >= 12) score++;
  else tips.push("Use at least 12 characters.");

  if (/[A-Z]/.test(value)) score++;
  else tips.push("Add uppercase letters.");

  if (/[a-z]/.test(value)) score++;
  else tips.push("Add lowercase letters.");

  if (/[0-9]/.test(value)) score++;
  else tips.push("Add numbers.");

  if (/[^A-Za-z0-9]/.test(value)) score++;
  else tips.push("Add special characters.");

  if (!value) {
    strength.textContent = "Enter a password";
    barFill.style.width = "0%";
    feedback.innerHTML = "";
    return;
  }

  let level = "Weak";
  let color = "#ef4444";

  if (score >= 4) {
    level = "Strong";
    color = "#22c55e";
  } else if (score >= 3) {
    level = "Medium";
    color = "#f59e0b";
  }

  strength.textContent = level + " (" + score + "/5)";
  strength.style.color = color;
  barFill.style.width = (score / 5 * 100) + "%";
  barFill.style.background = color;

  feedback.innerHTML = tips.length
    ? tips.map(t => "<li>" + t + "</li>").join("")
    : "<li>Good! All basic checks passed.</li>";
}

document.getElementById("generateBtn")
.addEventListener("click", generatePassword);

function generatePassword() {
  const length = Number(document.getElementById("length").value);

  if (!Number.isInteger(length) || length < 8 || length > 64) {
    alert("Choose a length between 8 and 64.");
    return;
  }

  const groups = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%^&*()-_=+"
  ];

  const all = groups.join("");
  const random = new Uint32Array(length);
  const limit = Math.floor(4294967296 / all.length) * all.length;

  let result = "";

  // Rejection sampling avoids modulo bias.
  while (result.length < length) {
    const batch = new Uint32Array(length);
    crypto.getRandomValues(batch);

    for (const n of batch) {
      if (n < limit) {
        result += all[n % all.length];
        if (result.length === length) break;
      }
    }
  }

  // Ensure every character group is represented.
  const chars = result.split("");
  groups.forEach((group, i) => {
    chars[i] = group[crypto.getRandomValues(new Uint32Array(1))[0] % group.length];
  });

  // Shuffle the generated characters.
  for (let i = chars.length - 1; i > 0; i--) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0];
    const j = n % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  document.getElementById("generated").value = chars.join("");
  document.getElementById("copyStatus").textContent = "";
}

document.getElementById("copyBtn")
.addEventListener("click", async () => {
  const generated = document.getElementById("generated");

  if (!generated.value) {
    alert("Generate a password first.");
    return;
  }

  try {
    await navigator.clipboard.writeText(generated.value);
    document.getElementById("copyStatus").textContent =
      "Password copied successfully!";
  } catch {
    generated.select();
    document.getElementById("copyStatus").textContent =
      "Select and copy the password manually.";
  }
});
