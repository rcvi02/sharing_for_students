import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addToast } from '../store/slices/uiSlice.js';

export function useToast() {
  const dispatch = useDispatch();
  return useCallback(
    (message, type = 'info', title = '') => {
      dispatch(addToast({ message, type, title }));
    },
    [dispatch]
  );
}
