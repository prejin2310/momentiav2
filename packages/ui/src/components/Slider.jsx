"use client";
import { useId } from "react";
import "./slider.css";

/** Native keyboard/touch range control. Forwards input attributes and change events.
 * @param {import('react').InputHTMLAttributes<HTMLInputElement> & {
 * label: string, formatValue?: (value: number) => string
 * }} props
 */
export function Slider({
  label,
  value = 0,
  min = 0,
  max = 100,
  step = 1,
  formatValue = String,
  id,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const text = formatValue(Number(value));
  return (
    <div className={`momentia-slider ${className}`}>
      <div className="momentia-slider-heading">
        <label htmlFor={inputId}>{label}</label>
        <output htmlFor={inputId}>{text}</output>
      </div>
      <input
        {...props}
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
      />
    </div>
  );
}
