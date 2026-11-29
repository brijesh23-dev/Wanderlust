const bookingForm = document.getElementById("booking-form");
const availabilityButton = document.getElementById("check-availability");
const availabilityResult = document.getElementById("availability-result");
const priceBreakdown = document.getElementById("price-breakdown");
const totalNights = document.getElementById("total-nights");
const totalPrice = document.getElementById("total-price");
const checkIn = document.getElementById("checkIn");
const checkOut = document.getElementById("checkOut");

const pricePerNight = Number(bookingForm.dataset.price);
const today = new Date();
const todayValue = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

checkIn.min = todayValue;

const resetAvailability = () => {
  availabilityResult.textContent = "";
  availabilityResult.className = "mt-3";
  priceBreakdown.classList.add("d-none");
};

checkIn.addEventListener("change", () => {
  checkOut.min = checkIn.value || todayValue;
  if (checkOut.value && checkOut.value <= checkIn.value) {
    checkOut.value = "";
  }
  resetAvailability();
});

checkOut.addEventListener("change", resetAvailability);

availabilityButton.addEventListener("click", async () => {
  if (!bookingForm.reportValidity()) return;

  let response;
  let result;
  try {
    response = await fetch(
      `${bookingForm.action}/availability`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkIn: checkIn.value,
          checkOut: checkOut.value,
        }),
      },
    );
    result = await response.json();
  } catch {
    availabilityResult.textContent =
      "Unable to check availability. Please try again.";
    availabilityResult.className = "mt-3 text-danger";
    priceBreakdown.classList.add("d-none");
    return;
  }

  availabilityResult.textContent = result.message;
  availabilityResult.className = response.ok
    ? "mt-3 text-success"
    : "mt-3 text-danger";
  priceBreakdown.classList.toggle("d-none", !response.ok);

  if (response.ok) {
    const nights = Math.ceil(
      (new Date(checkOut.value) - new Date(checkIn.value)) / (1000 * 60 * 60 * 24),
    );
    totalNights.textContent = nights;
    totalPrice.textContent = `₹${(nights * pricePerNight).toLocaleString("en-IN")}`;
  }
});
