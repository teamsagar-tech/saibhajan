import { useEffect } from 'react';

const useSEO = (title, description) => {
  useEffect(() => {
    if (title) {
      document.title = `${title} | Shri Sai Bhajan Sanskrutik Mandal`;
    }
    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
    }
  }, [title, description]);
};

export default useSEO;
