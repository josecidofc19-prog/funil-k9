export class CheckoutError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'CheckoutError';
  }
}
