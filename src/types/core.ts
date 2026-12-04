/**
 * The options used to create the widget. You can read more
 * here: {@link https://docs.fintoc.com/docs/widget}.
 */
export type FintocOptions = Record<string, any>;

/**
 * The state of a card field, received by {@link CardFieldsOptions.onChange}
 * every time the field changes.
 */
export interface CardFieldChange {
  field: 'number' | 'expiry' | 'cvc';
  empty: boolean;
  complete: boolean;
  error: { code: string } | null;
}

/**
 * The styles applied inside the card fields, by state.
 */
export interface CardFieldsStyle {
  base?: Record<string, unknown>;
  placeholder?: Record<string, unknown>;
  invalid?: Record<string, unknown>;
}

/**
 * The options used to mount the card fields. You can read more
 * here: {@link https://docs.fintoc.com/guides/payments/accept-a-payment/checkout-fields}.
 */
export interface CardFieldsOptions {
  publicKey: string;
  sessionToken: string;
  cardFields: {
    number: { selector: string };
    expiry: { selector: string };
    cvc: { selector: string };
    style?: CardFieldsStyle;
  };
  onChange?: (change: CardFieldChange) => void;
}

/**
 * The cardholder data sent with {@link CardFields.submit}.
 */
export interface CardFieldSubmitRequest {
  holderName: string;
  holderTaxId?: {
    type: 'cl_rut' | 'mx_rfc' | 'custom';
    value: string;
  };
  installments?: number;
  savePaymentMethod?: boolean;
  setAsDefault?: boolean;
}

/**
 * The result of {@link CardFields.submit}.
 */
export type CardFieldSubmitResult =
  | {
    status: 'ready';
    card: {
      brand: string;
      country: string;
      kind: string;
      'last_four_digits': string | null;
    } | null;
    error: null;
  }
  | {
    status: 'error';
    card: null;
    error: { code: string; message: string };
  };

/**
 * The card fields mounted by {@link Fintoc.create}.
 */
export interface CardFields {
  /**
   * This method submits the card typed in the fields, along
   * with the cardholder data in `request`.
   *
   * @param request - The cardholder data.
   *
   * @returns A promise that resolves with the result of the submit.
   */
  submit: (request: CardFieldSubmitRequest) => Promise<CardFieldSubmitResult>;
  /**
   * This method removes the card fields from the DOM.
   */
  destroy: () => void;
}

/**
 * The Fintoc widget. You can read more
 * here: {@link https://docs.fintoc.com/docs/widget}.
 */
export interface FintocWidget {
  /**
   * This method opens the Fintoc widget, revealing it
   * in the UI.
   */
  open: () => void;
  /**
   * This method closes the Fintoc widget, concealing it
   * in the UI. Keep in mind that this method **doesn't destroy
   * the widget**, it just hides it. You can re-open it by
   * using the `open` method again.
   */
  close: () => void;
  /**
   * This method destroys the Fintoc widget. This means that
   * it will no longer exist on the DOM, so you can't use
   * the `open` method to re-open it. If you need to open
   * the widget again, you need to create a new one using the
   * {@link Fintoc.create} method of the {@link Fintoc} object.
   */
  destroy: () => void;
}

/**
 * The options used by {@link Fintoc.handleNextAction}.
 */
export interface HandleNextActionOptions {
  publicKey: string;
  widgetToken: string;
}

/**
 * The result of {@link Fintoc.handleNextAction}.
 */
export type HandleNextActionResult =
  | { status: 'succeeded' }
  | { status: 'error'; error: { code: string; message: string } };

/**
 * The object containing the {@link Fintoc.create} method, used
 * to create an instance of the Fintoc widget or to mount the card fields,
 * and the {@link Fintoc.handleNextAction} method.
 */
export interface Fintoc {
  /**
   * This method creates an instance of the Fintoc
   * widget, using `options` to initialize it.
   *
   * @param options - The options used to create the widget. You can read
   *   more here: {@link https://docs.fintoc.com/docs/widget}.
   *
   * @returns The Fintoc widget.
   */
  create(options: FintocOptions & { cardFields?: never }): FintocWidget;
  /**
   * This method mounts the card fields, using `options`
   * to initialize them.
   *
   * @param options - The options used to mount the card fields.
   *
   * @returns The card fields.
   */
  create(options: CardFieldsOptions): CardFields;
  /**
   * This method completes the next action of a Payment Intent,
   * such as the 3DS authentication of the card, on your page.
   *
   * @param options - The public key and the `widget_token` of the Payment Intent.
   *
   * @returns A promise that resolves when the next action finishes. It never
   *   rejects: a failure resolves with `status: 'error'`. A `succeeded` status
   *   doesn't confirm the payment: wait for the `payment_intent.succeeded`
   *   webhook before fulfilling the order.
   */
  handleNextAction: (options: HandleNextActionOptions) => Promise<HandleNextActionResult>;
}
