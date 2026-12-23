import { describe, expect, test } from '@jest/globals';
import { readContact } from '../../ts/preorder-validation';

describe('Preorder contact validation', () => {
  test('formats a Ghanaian phone number correctly', () => {
    document.body.innerHTML = `
      <form id="preorder-form">
        <input name="customer" value="  Frederick  ">
        <input name="contact" value="024 123 4567">
      </form>
    `;

    const form = document.querySelector<HTMLFormElement>('#preorder-form');

    if (!form) {
      throw new Error('Preorder form not found');
    }

    const result = readContact(form);

    expect(result.customer).toBe('Frederick');
    expect(result.contact).toBe('+233241234567');
  });
});
