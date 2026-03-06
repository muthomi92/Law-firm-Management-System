import * as React from "react";

type AvatarProps = React.HTMLAttributes<HTMLDivElement>;
type AvatarImageProps = React.ImgHTMLAttributes<HTMLImageElement>;
type AvatarFallbackProps = React.HTMLAttributes<HTMLDivElement>;

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full ${className}`}
      {...props}
    />
  )
);
Avatar.displayName = "Avatar";

export const AvatarImage = React.forwardRef<
  HTMLImageElement,
  AvatarImageProps
>(({ className = "", ...props }, ref) => {
  const [error, setError] = React.useState(false);

  return (
    <img
      ref={ref}
      className={`aspect-square h-full w-full object-cover ${
        error ? "hidden" : ""
      } ${className}`}
      onError={() => setError(true)}
      {...props}
    />
  );
});
AvatarImage.displayName = "AvatarImage";

export const AvatarFallback = React.forwardRef<
  HTMLDivElement,
  AvatarFallbackProps
>(({ className = "", ...props }, ref) => (
  <div
    ref={ref}
    className={`flex h-full w-full items-center justify-center rounded-full bg-gray-200 text-sm font-medium ${className}`}
    {...props}
  />
));
AvatarFallback.displayName = "AvatarFallback";