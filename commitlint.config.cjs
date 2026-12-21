module.exports = {
  extends: ['@commitlint/config-conventional'],
  // tCon task commits ("T-12: ...") are allowed next to conventional ones, same header limit.
  ignores: [(message) => /^T-\d+: \S/.test(message) && message.split('\n')[0].length <= 100],
};
