'use client';

import { Provider } from 'react-redux';
import { store } from '../store';
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Provider store={store}>
          {children}
        </Provider>
      </body>
    </html>
  );
}
