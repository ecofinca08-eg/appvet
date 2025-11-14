import React from 'react';

// To satisfy TypeScript with web components like ion-icon, the global
// declaration has been moved to `types.ts` to fix JSX intrinsic element errors.

interface IconProps {
  name: string;
  className?: string;
}

const Icon: React.FC<IconProps> = ({ name, className }) => {
  return <ion-icon name={name} class={className}></ion-icon>;
};

export default Icon;
