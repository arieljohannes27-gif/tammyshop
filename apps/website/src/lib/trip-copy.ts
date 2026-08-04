/** Friendly trip status copy for riders and drivers. */

export function riderStatusCopy(status: string, driverName?: string | null) {
  const name = driverName?.split(" ")[0] || "Your driver";
  switch (status) {
    case "SEARCHING":
      return { title: "Finding a driver", detail: "We’re matching you with someone nearby." };
    case "ACCEPTED":
      return { title: `${name} accepted your ride`, detail: "They’re getting ready to come to you." };
    case "DRIVER_EN_ROUTE":
      return { title: `${name} is on the way`, detail: "Track them on the map below." };
    case "DRIVER_ARRIVED":
      return { title: `${name} has arrived`, detail: "Look out for their car at your pickup." };
    case "IN_PROGRESS":
      return { title: "Enjoy the ride", detail: "You’re on your way to your destination." };
    case "COMPLETED":
      return { title: "You’ve arrived", detail: "Confirm payment when you’re ready." };
    case "FAILED_PAYMENT":
      return { title: "Payment didn’t go through", detail: "Try card payment again, or ask your driver about cash." };
    case "PAID":
      return { title: "Ride complete", detail: "Thanks for riding with MitchellsCAB." };
    case "RATED":
      return { title: "Thanks for the feedback", detail: "See you on the next ride." };
    case "CANCELLED_BY_CUSTOMER":
      return { title: "Ride cancelled", detail: "You cancelled this ride." };
    case "CANCELLED_BY_DRIVER":
      return { title: "Ride cancelled", detail: "The driver cancelled. You can book again anytime." };
    case "CANCELLED_BY_DISPATCH":
      return { title: "Ride cancelled", detail: "Support cancelled this ride." };
    case "CANCELLED_TIMEOUT":
      return { title: "No driver found", detail: "Nobody was available in time. You can book again." };
    default:
      return { title: status.replace(/_/g, " "), detail: "" };
  }
}

export function driverStatusCopy(status: string, paymentMethod?: string | null) {
  switch (status) {
    case "ACCEPTED":
      return { title: "Head to pickup", detail: "Open maps when you’re ready to navigate." };
    case "DRIVER_EN_ROUTE":
      return { title: "En route to rider", detail: "Let them know if you’re delayed." };
    case "DRIVER_ARRIVED":
      return { title: "You’ve arrived", detail: "Start the trip when the rider is in the car." };
    case "IN_PROGRESS":
      return { title: "Trip in progress", detail: "Navigate to the destination." };
    case "COMPLETED":
      if (paymentMethod === "CASH") {
        return { title: "Waiting for cash", detail: "Confirm when you’ve received cash from the rider." };
      }
      if (paymentMethod === "PAYFAST" || paymentMethod === "CARD") {
        return { title: "Waiting for payment", detail: "The rider is paying by card." };
      }
      return { title: "Trip complete", detail: "Waiting for payment to settle." };
    case "FAILED_PAYMENT":
      return { title: "Payment failed", detail: "Ask the rider to try card payment again, or switch to cash with support." };
    case "PAID":
      return { title: "You’re paid", detail: "Your 90% is in your wallet." };
    case "RATED":
      return { title: "Trip closed", detail: "Earnings are in your wallet." };
    default:
      return { title: status.replace(/_/g, " "), detail: "" };
  }
}

export const CANCEL_REASONS_RIDER = [
  "Changed my plans",
  "Waited too long",
  "Booked by mistake",
  "Driver too far",
  "Other",
];

export const CANCEL_REASONS_DRIVER = [
  "Rider not responding",
  "Unsafe pickup area",
  "Car issue",
  "Personal emergency",
  "Other",
];
