import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { AppRouter } from './routes/AppRouter.jsx';
import { ToastContainer } from './components/feedback/ToastContainer.jsx';

export default function App() {
  return (
    <Provider store={store}>
      <AppRouter />
      <ToastContainer />
    </Provider>
  );
}
