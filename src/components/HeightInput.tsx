import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface HeightInputProps {
  heightCm: number;
  onChange: (cm: number) => void;
}

function cmToFeetInches(cm: number) {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
}

function feetInchesToCm(feet: number, inches: number) {
  return Math.round((feet * 12 + inches) * 2.54);
}

const HeightInput = ({ heightCm, onChange }: HeightInputProps) => {
  const [mode, setMode] = useState<"cm" | "ft">("ft");
  const [feet, setFeet] = useState(0);
  const [inches, setInches] = useState(0);
  const [cmVal, setCmVal] = useState(heightCm);

  useEffect(() => {
    const { feet: f, inches: i } = cmToFeetInches(heightCm);
    setFeet(f);
    setInches(i);
    setCmVal(heightCm);
  }, [heightCm]);

  const handleFeetChange = (f: number) => {
    setFeet(f);
    onChange(feetInchesToCm(f, inches));
  };

  const handleInchesChange = (i: number) => {
    setInches(i);
    onChange(feetInchesToCm(feet, i));
  };

  const handleCmChange = (cm: number) => {
    setCmVal(cm);
    onChange(cm);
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
              type="number"
              value={feet || ""}
              onChange={(e) => handleFeetChange(Number(e.target.value))}
              placeholder="5"
              min={1}
              max={8}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">ফুট</span>
          </div>
          <div className="relative">
            <Input
              type="number"
              value={inches || ""}
              onChange={(e) => handleInchesChange(Number(e.target.value))}
              placeholder="6"
              min={0}
              max={11}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">ইঞ্চি</span>
          </div>
        </div>
      ) : (
        <Input
          type="number"
          value={cmVal || ""}
          onChange={(e) => handleCmChange(Number(e.target.value))}
          placeholder="১৭০"
        />
      )}
    </div>
  );
};

export default HeightInput;
