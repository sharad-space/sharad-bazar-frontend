export function validateCheckout(addressId, paymentMethod) {
  const errors = [];
  if (!addressId) errors.push('Please select a delivery address.');
  if (!paymentMethod) errors.push('Please select a payment method.');
  return errors;
}

export default validateCheckout;
