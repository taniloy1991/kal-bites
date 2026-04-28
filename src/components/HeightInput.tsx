import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface HeightInputProps {
  heightCm: number;
  onChange: (cm: number) => void;
}

function cmToFeetInches(cm: number) {
  if (!cm || cm <= 0) return { feet: 0, inches: 0 };
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

function feetInchesToCm(feet: number, inches: number) {
  return Math.round((feet * 12 + inches) * 2.54);
}

const HeightInput = ({ heightCm, onChange }: HeightInputProps) => {
  const [mode, setMode] = useState<"cm" | "ft">("ft");
  const initial = cmToFeetInches(heightCm);
  const [feetStr, setFeetStr] = useState<string>(heightCm > 0 ? String(initial.feet) : "");
  const [inchesStr, setInchesStr] = useState<string>(heightCm > 0 ? String(initial.inches) : "");
  const [cmStr, setCmStr] = useState<string>(heightCm > 0 ? String(heightCm) : "");
  const isInternalChange = useRef(false);

  // Sync from parent only on external changes
  useEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    if (heightCm > 0) {
      const { feet, inches } = cmToFeetInches(heightCm);
      setFeetStr(String(feet));
      setInchesStr(String(inches));
      setCmStr(String(heightCm));
    }
  }, [heightCm]);

  const commit = (f: number, i: number) => {
    isInternalChange.current = true;
    onChange(feetInchesToCm(f, i));
  };

  const handleFeetChange = (val: string) => {
    // Allow only digits, max 1 char (0-8)
    const cleaned = val.replace(/[^\d]/g, "").slice(0, 1);
    setFeetStr(cleaned);
    const f = cleaned === "" ? 0 : Math.min(8, Number(cleaned));
    const i = inchesStr === "" ? 0 : Number(inchesStr);
    commit(f, i);
  };

  const handleInchesChange = (val: string) => {
    // Allow up to 2 digits, max 11
    const cleaned = val.replace(/[^\d]/g, "").slice(0, 2);
    let i = cleaned === "" ? 0 : Number(cleaned);
    if (i > 11) i = 11;
    setInchesStr(cleaned === "" ? "" : String(i));
    const f = feetStr === "" ? 0 : Number(feetStr);
    commit(f, i);
  };

  const handleCmChange = (val: string) => {
    const cleaned = val.replace(/[^\d]/g, "").slice(0, 3);
    setCmStr(cleaned);
    isInternalChange.current = true;
    onChange(cleaned === "" ? 0 : Number(cleaned));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground">উচ্চতা</label>
        <Tabs value={mode} onValueChange={(v) => setMode(v as "cm" | "ft")}>
          <TabsList className="h-7">
            <TabsTrigger value="ft" className="text-xs px-2 h-5">ফুট/ইঞ্চি</TabsTrigger>
            <TabsTrigger value="cm" className="text-xs px-2 h-5">সেমি</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {mode === "ft" ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={feetStr}
              onChange={(e) => handleFeetChange(e.target.value)}
              placeholder="৫"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">ফুট</span>
          </div>
          <div className="relative">
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={inchesStr}
              onChange={(e) => handleInchesChange(e.target.value)}
              placeholder="৬"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">ইঞ্চি</span>
          </div>
        </div>
      ) : (
        <Input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={cmStr}
          onChange={(e) => handleCmChange(e.target.value)}
          placeholder="১৭০"
        />
      )}
    </div>
  );
};

export default HeightInput;
