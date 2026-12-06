/** Climate-plan controls have no borders or rings; keyboard focus shows as an outline instead. */
export const focusOutlineClassName =
  "focus-visible:ring-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const controlClassName = `w-full rounded-md bg-black-1 px-3 py-2 text-base font-light text-white placeholder:text-grey ${focusOutlineClassName}`;

export const actionButtonClassName = `active:ring-0 ${focusOutlineClassName}`;

export const checkboxClassName = `mt-1 border-0 bg-black-1 shadow-none data-[state=checked]:bg-orange-2 data-[state=checked]:text-black ${focusOutlineClassName}`;
