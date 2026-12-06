const format = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  const payload = meta ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level}] ${message}${payload}`;
};

const logger = {
  info(message, meta) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(format('INFO', message, meta));
    }
  },
  warn(message, meta) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(format('WARN', message, meta));
    }
  },
  error(message, meta) {
    console.error(format('ERROR', message, meta));
  },
};

export default logger;
