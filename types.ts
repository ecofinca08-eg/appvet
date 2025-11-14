import React from 'react';

export interface Village {
    id: number;
    name: string;
}

export interface Farmer {
    id: number;
    name: string;
    idCard: string;
    villageId: number;
}

export interface Cow {
    id: number;
    badgeNumber: string;
    farmerId: number;
}

// FIX: Define types for custom elements in a central types file.
// This resolves an issue where defining this in a component file was overwriting
// all other JSX intrinsic element types, causing errors project-wide.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'ion-icon': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        name: string;
        class?: string;
      };
    }
  }
}
