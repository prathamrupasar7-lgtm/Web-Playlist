interface SettingsSliderProps {
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export default function SettingsSlider({ label, description, value, min, max, onChange }: SettingsSliderProps) {
  return (
    <div className="py-3">
      <div className="flex items-center justify-between mb-2">
        <div className="min-w-0 flex-1 mr-4">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
          )}
        </div>
        <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">{value}s</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full appearance-none cursor-pointer accent-blue-600 dark:accent-blue-400"
      />
      <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
        <span>{min}s</span>
        <span>{max}s</span>
      </div>
    </div>
  );
}
