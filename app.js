const starterCourses = [
  {
    id: "math-foundation",
    title: "Complete Math Foundation",
    category: "foundation",
    price: 999,
    duration: "18 lectures",
    description: "Build clear concepts in arithmetic, algebra, geometry, and problem solving.",
    icon: "M",
    video: "https://example.com/math-foundation"
  },
  {
    id: "exam-strategy",
    title: "Exam Success Strategy",
    category: "exam",
    price: 1499,
    duration: "12 lectures",
    description: "Plan revision, solve papers faster, and avoid common exam mistakes.",
    icon: "OK",
    video: "https://example.com/exam-strategy"
  },
  {
    id: "spoken-confidence",
    title: "Spoken English Confidence",
    category: "skills",
    price: 799,
    duration: "15 lectures",
    description: "Practice everyday English, interview answers, and confident speaking habits.",
    icon: "Aa",
    video: "https://example.com/spoken-confidence"
  }
];

const courseGrid = document.querySelector("#courseGrid");
const lessonList = document.querySelector("#lessonList");
const uploadForm = document.querySelector("#uploadForm");
const checkoutModal = document.querySelector("#checkoutModal");
const checkoutContent = document.querySelector("#checkoutContent");
const filters = document.querySelectorAll(".filter");

const storedCourses = JSON.parse(localStorage.getItem("pinkalCourses") || "[]");
let courses = [...starterCourses, ...storedCourses];
let activeFilter = "all";

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function renderCourses() {
  const visibleCourses = courses.filter((course) => activeFilter === "all" || course.category === activeFilter);

  courseGrid.innerHTML = visibleCourses
    .map(
      (course) => `
        <article class="course-card">
          <div class="course-thumb">
            <strong>${course.category.replace("-", " ")}</strong>
            <span>${course.icon || "Play"}</span>
          </div>
          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <div class="course-meta">
            <span>${course.duration || "New lecture"}</span>
            <span>${money(Number(course.price))}</span>
          </div>
          <button class="buy-button" data-buy="${course.id}">Purchase Course</button>
        </article>
      `
    )
    .join("");
}

function renderLessons() {
  const enrolled = JSON.parse(localStorage.getItem("pinkalEnrolled") || "[]");
  const lessons = enrolled.length ? courses.filter((course) => enrolled.includes(course.id)) : courses.slice(0, 3);

  lessonList.innerHTML = lessons
    .map(
      (course, index) => `
        <button class="lesson-item" data-video="${course.video}">
          <strong>${index + 1}. ${course.title}</strong>
          <span>${enrolled.includes(course.id) ? "Purchased" : "Preview available"} - ${course.duration || "1 lecture"}</span>
        </button>
      `
    )
    .join("");
}

function openCheckout(course) {
  checkoutContent.innerHTML = `
    <div class="checkout-content">
      <p class="eyebrow">Checkout preview</p>
      <h3>${course.title}</h3>
      <p>${course.description}</p>
      <div class="checkout-steps">
        <span>1. Student account login</span>
        <span>2. Pay ${money(Number(course.price))} with Razorpay, Stripe, or UPI</span>
        <span>3. Course unlocks in the learning dashboard</span>
      </div>
      <button class="primary-action" data-enroll="${course.id}">Simulate Purchase</button>
    </div>
  `;
  checkoutModal.showModal();
}

document.addEventListener("click", (event) => {
  const scrollTarget = event.target.closest("[data-scroll]");
  if (scrollTarget) {
    document.querySelector(scrollTarget.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  }

  const buyButton = event.target.closest("[data-buy]");
  if (buyButton) {
    const course = courses.find((item) => item.id === buyButton.dataset.buy);
    openCheckout(course);
  }

  const enrollButton = event.target.closest("[data-enroll]");
  if (enrollButton) {
    const enrolled = new Set(JSON.parse(localStorage.getItem("pinkalEnrolled") || "[]"));
    enrolled.add(enrollButton.dataset.enroll);
    localStorage.setItem("pinkalEnrolled", JSON.stringify([...enrolled]));
    checkoutModal.close();
    renderLessons();
    document.querySelector("#learn").scrollIntoView({ behavior: "smooth" });
  }
});

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    filters.forEach((item) => item.classList.remove("active"));
    filter.classList.add("active");
    activeFilter = filter.dataset.filter;
    renderCourses();
  });
});

uploadForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(uploadForm);
  const videoFile = data.get("videoFile");
  const videoLink = data.get("video");

  if (!videoLink && (!videoFile || !videoFile.name)) {
    alert("Please add a video lecture link or select a video file.");
    return;
  }

  const newCourse = {
    id: crypto.randomUUID(),
    title: data.get("title"),
    category: data.get("category"),
    price: Number(data.get("price")),
    duration: videoFile?.name ? videoFile.name : "Uploaded lecture",
    description: data.get("description"),
    video: videoLink || videoFile.name,
    icon: "Play"
  };

  storedCourses.push(newCourse);
  localStorage.setItem("pinkalCourses", JSON.stringify(storedCourses));
  courses = [...starterCourses, ...storedCourses];
  activeFilter = "all";
  filters.forEach((item) => item.classList.toggle("active", item.dataset.filter === "all"));
  uploadForm.reset();
  renderCourses();
  renderLessons();
  document.querySelector("#courses").scrollIntoView({ behavior: "smooth" });
});

renderCourses();
renderLessons();
