interface IonIconProps {
  name: string;
  ariaHidden?: boolean;
  className?: string;
}

export default function IonIcon({ name, ariaHidden = true, className }: IonIconProps) {
  return (
    <ion-icon 
      name={name} 
      aria-hidden={ariaHidden ? "true" : undefined}
      className={className}
    />
  );
}

// TypeScript declaration for ion-icon
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'ion-icon': any;
    }
  }
}

