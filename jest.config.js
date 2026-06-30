module.exports = {
  projects: [
    {
      displayName: 'node',
      testMatch: [
        '<rootDir>/scripts/**/*.test.js',
        '<rootDir>/workers/**/*.test.js',
      ],
      testEnvironment: 'node',
      transform: {},
    },
    {
      displayName: 'jsdom',
      testMatch: ['<rootDir>/src/**/*.test.{js,jsx,ts,tsx}'],
      testEnvironment: 'jsdom',
      transform: {
        '^.+\\.[jt]sx?$': [
          'babel-jest',
          {
            presets: [
              ['@babel/preset-env', { targets: { node: 'current' } }],
              ['@babel/preset-react', { runtime: 'automatic' }],
              '@babel/preset-typescript',
            ],
          },
        ],
      },
      moduleNameMapper: {
        '\\.(css|less|scss)$': 'identity-obj-proxy',
        '\\.svg$': '<rootDir>/__mocks__/svgMock.js',
      },
    },
  ],
};
