import * as React from 'react';

// Polyfill React.default for React 19 + Expo Metro Runtime compatibility
if (!('default' in React)) {
  Object.defineProperty(React, 'default', {
    value: React,
    writable: false,
    enumerable: true,
    configurable: true,
  });
}

// Ensure global React is set if needed by older libraries
if (typeof global !== 'undefined') {
  global.React = React;
} else if (typeof window !== 'undefined') {
  window.React = React;
}

// Load the standard Expo Router entry
import 'expo-router/entry';
