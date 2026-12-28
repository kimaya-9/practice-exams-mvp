"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { printOnly } from "@/lib/print-exam";

// One button per sheet: printed together on both sides of the paper, the answers
// could stand on the back of the questions. names: see pdfNames().
export function PrintButtons({ texts, names }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="lg" onClick={() => printOnly("questions", names.questions)}>
        <Printer aria-hidden="true" />
        {texts.printQuestions}
      </Button>
      <Button variant="outline" size="lg" onClick={() => printOnly("answers", names.answers)}>
        <Printer aria-hidden="true" />
        {texts.printAnswers}
      </Button>
    </div>
  );
}
