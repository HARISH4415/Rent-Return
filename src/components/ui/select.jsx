import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef(function SelectTrigger(
  { className, children, ...props },
  ref
) {
  return (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        'flex w-full items-center justify-between gap-2 rounded-xl bg-transparent text-left text-sm font-semibold text-[#1C1917] outline-none transition focus:text-[#B45309] disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#6B6559] transition-transform duration-200 [[data-state=open]>&]:rotate-180 [[data-state=open]>&]:text-[#CA8A04]" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
});

const SelectContent = React.forwardRef(function SelectContent(
  { className, children, position = 'popper', sideOffset = 8, ...props },
  ref
) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        sideOffset={sideOffset}
        className={cn(
          'z-50 min-w-[220px] overflow-hidden rounded-2xl border border-[#EFE9D5] bg-white p-1.5 text-[#1C1917] shadow-float',
          className
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="max-h-72 w-full overflow-y-auto">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
});

const SelectItem = React.forwardRef(function SelectItem(
  { className, children, ...props },
  ref
) {
  return (
    <SelectPrimitive.Item
      ref={ref}
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1C1917] outline-none transition-colors data-[disabled]:pointer-events-none data-[highlighted]:bg-[#FEF9C3] data-[state=checked]:bg-[#FEF9C3]/80 data-[highlighted]:text-[#1C1917] data-[state=checked]:font-bold data-[state=checked]:text-[#A16207] data-[disabled]:opacity-50',
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="ml-auto flex h-4 w-4 shrink-0 items-center justify-center text-[#CA8A04]">
        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
});

export { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue };
