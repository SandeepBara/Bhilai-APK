module.exports = {
  preset: 'react-native',
  setupFiles: ['react-native-gesture-handler/jestSetup.js'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native(?:-[^/]+)?|@react-native(?:-community|-async-storage|-clipboard)?|@react-navigation)/)',
  ],
};
