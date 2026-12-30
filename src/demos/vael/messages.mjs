import messages from './locales/es-UY.json' with { type: 'json' };

export { messages };

export function format(message, values) {
  return message.replace(/{(\w+)}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Unknown message field "{${key}}"`);
    return values[key];
  });
}
