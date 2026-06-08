import { useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";

function StripePaymentForm({ booking, user, onBookingUpdated }) {
  const stripe = useStripe();
  const elements = useElements();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    try {
      setSubmitting(true);
      setError("");

      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message || "Datele de plată sunt invalide.");
      }

      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (confirmError) {
        throw new Error(confirmError.message || "Plata nu a putut fi confirmată.");
      }

      if (paymentIntent?.status === "succeeded") {
        const response = await fetch(
          `http://localhost:5000/api/bookings/${booking._id}/status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: user._id,
              status: "confirmed",
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Rezervarea nu a putut fi actualizată după plată."
          );
        }

        onBookingUpdated(data);
        return;
      }

      throw new Error("Plata nu a fost finalizată.");
    } catch (err) {
      setError(err.message || "A apărut o eroare.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    try {
      setSubmitting(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/bookings/${booking._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user._id,
            status: "cancelled",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Rezervarea nu a putut fi anulată.");
      }

      onBookingUpdated(data);
    } catch (err) {
      setError(err.message || "A apărut o eroare.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="stripe-payment-element-wrapper">
        <PaymentElement />
      </div>

      {error && <p className="payment-error">{error}</p>}

      <div className="payment-actions">
        <button
          type="submit" className="primary-btn" disabled={!stripe || !elements || submitting}
        >
          {submitting ? "Se procesează..." : "Plătește acum"}
        </button>

        <button
          type="button" className="secondary-btn" disabled={submitting} onClick={handleCancel}
        >
          Anulează plata
        </button>
      </div>
    </form>
  );
}

export default StripePaymentForm;