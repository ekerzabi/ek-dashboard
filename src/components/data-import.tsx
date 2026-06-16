import { useMemo, useState } from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";

const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma",
  "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee",
  "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
];

type DataType =
  | "aces"
  | "ssis"
  | "behavior"
  | "state-test"
  | "logfile"
  | "demographics";

type FormType = "student" | "teacher";

type MappingField = {
  key: string;
  label: string;
  required: boolean;
};

type SavedImport = {
  id: string;
  label: string;
  uploadType: DataType;
  fileName: string;
  notes: string;
  testPeriod: string;
  groupAssignment: string;
  formType: string;
  importedRows: Record<string, string>[];
  summary: string;
  createdAt: string;
};

const DATA_LABELS: Record<DataType, string> = {
  aces: "ACES rating scale",
  ssis: "SSIS-RS rating scale",
  behavior: "Behavior data",
  "state-test": "State test score data",
  logfile: "Logfile data",
  demographics: "Demographics data",
};

const COMMON_FIELDS: MappingField[] = [
  { key: "studentId", label: "Student ID", required: true },
  { key: "classroomId", label: "Classroom ID", required: true },
  { key: "teacherId", label: "Teacher ID", required: true },
];

const LOGFILE_FIELDS: MappingField[] = [
  { key: "teamId", label: "Team ID", required: true },
  { key: "lesson", label: "Lesson", required: true },
  { key: "unit", label: "Unit", required: true },
  { key: "slide", label: "Slide", required: true },
  { key: "chatText", label: "Chat text", required: true },
  { key: "timestamp", label: "Timestamp", required: true },
  { key: "responseType", label: "Response type", required: true },
  { key: "topCode", label: "Top Code", required: true },
  { key: "subCode", label: "Sub Code", required: true },
  { key: "reverseCode", label: "Reverse Code", required: true },
];

const SSIS_COMPOSITES: MappingField[] = [
  { key: "selfAwareness", label: "Self-Awareness", required: true },
  { key: "selfManagement", label: "Self-Management", required: true },
  { key: "socialAwareness", label: "Social-Awareness", required: true },
  { key: "relationshipSkills", label: "Relationship Skills", required: true },
  { key: "responsibleDecisionMaking", label: "Responsible Decision Making", required: true },
];

const ACES_COMPOSITES: MappingField[] = [
  { key: "interpersonalSkills", label: "Interpersonal Skills", required: true },
  { key: "engagement", label: "Engagement", required: true },
  { key: "motivation", label: "Motivation", required: true },
  { key: "studySkills", label: "Study Skills", required: true },
];

const ACES_TEACHER_FIELDS: MappingField[] = [
  { key: "academicAttitudes", label: "Academic Attitudes and Beliefs", required: false },
];

const BEHAVIOR_FIELDS: MappingField[] = [
  { key: "officeReferrals", label: "Number of Office Referrals", required: true },
  { key: "incidentDescription", label: "Incident Description", required: true },
];

const STATE_TEST_FIELDS: MappingField[] = [
  { key: "mathScore", label: "Math Score", required: true },
  { key: "languageArtsScore", label: "Language Arts Score", required: true },
];

const DEMOGRAPHICS_FIELDS: MappingField[] = [
  { key: "studentId", label: "Student ID", required: true },
  { key: "gender", label: "Gender", required: true },
  { key: "grade", label: "Grade", required: true },
  { key: "ethnicity", label: "Ethnicity", required: true },
];

const TEST_PERIODS = [
  { value: "pretest", label: "Pretest" },
  { value: "posttest", label: "Posttest" },
];

function parseCsvHeaders(text: string) {
  const lines = text.split(/\r?\n/).filter(line => line.trim());
  if (!lines.length) return [];
  const headerLine = lines[0];
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < headerLine.length; i++) {
    const char = headerLine[i];
    if (char === '"') {
      if (inQuotes && headerLine[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }
  result.push(current.trim());
  return result.filter(Boolean);
}

function parseCsvText(text: string) {
  const rows: string[][] = [];
  let current: string = "";
  let currentRow: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      currentRow.push(current.trim());
      current = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      currentRow.push(current.trim());
      rows.push(currentRow);
      currentRow = [];
      current = "";
      continue;
    }

    current += char;
  }

  if (current.length > 0 || currentRow.length > 0) {
    currentRow.push(current.trim());
    rows.push(currentRow);
  }

  return rows;
}

export function DataImport() {
  const [selectedDataType, setSelectedDataType] = useState<DataType>("aces");
  const [formType, setFormType] = useState<FormType>("student");
  const [testPeriod, setTestPeriod] = useState<string>("pretest");
  const [groupAssignment, setGroupAssignment] = useState<string>("treatment");
  const [stateValue, setStateValue] = useState<string>(STATES[0]);
  const [notes, setNotes] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [savedImports, setSavedImports] = useState<SavedImport[]>([]);
  const [loadError, setLoadError] = useState<string>("");
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [importSummary, setImportSummary] = useState<string>("");

  const fieldPrompts = useMemo<MappingField[]>(() => {
    if (selectedDataType === "demographics") {
      return DEMOGRAPHICS_FIELDS;
    }

    const prompts: MappingField[] = [...COMMON_FIELDS];

    if (selectedDataType === "logfile") {
      prompts.push(...LOGFILE_FIELDS);
    }

    if (selectedDataType === "ssis") {
      prompts.push(...SSIS_COMPOSITES);
    }

    if (selectedDataType === "aces") {
      prompts.push(...ACES_COMPOSITES);
      if (formType === "teacher") {
        prompts.push(...ACES_TEACHER_FIELDS);
      }
    }

    if (selectedDataType === "behavior") {
      prompts.push(...BEHAVIOR_FIELDS);
    }

    if (selectedDataType === "state-test") {
      prompts.push(...STATE_TEST_FIELDS);
    }

    return prompts;
  }, [formType, selectedDataType]);

  const headerOptions = useMemo(
    () => headers.length > 0 ? headers : ["Choose file to load headers"],
    [headers],
  );

  const requiredFieldsMissing = useMemo(() => {
    return fieldPrompts.some(field => field.required && !mapping[field.key]);
  }, [fieldPrompts, mapping]);

  const hasDemographicsUpload = useMemo(() => {
    return savedImports.some(importItem => importItem.uploadType === "demographics");
  }, [savedImports]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setFileName("");
      setHeaders([]);
      setParsedRows([]);
      setMapping({});
      setLoadError("");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === "string") {
        try {
          const rows = parseCsvText(text).filter(row => row.some(cell => cell !== ""));
          if (!rows.length) {
            throw new Error("CSV appears to be empty.");
          }
          const newHeaders = rows[0];
          const rowObjects = rows.slice(1).map(row => {
            const record: Record<string, string> = {};
            newHeaders.forEach((header, index) => {
              record[header] = row[index] ?? "";
            });
            return record;
          });

          setHeaders(newHeaders);
          setParsedRows(rowObjects);
          setMapping({});
          setImportSummary("");
          setLoadError("");
        } catch (error) {
          setHeaders([]);
          setParsedRows([]);
          setMapping({});
          setLoadError(error instanceof Error ? error.message : "Failed to parse CSV file.");
        }
      }
    };
    reader.readAsText(file);
  };

  const handleMappingChange = (fieldKey: string, columnName: string) => {
    setMapping(prev => ({ ...prev, [fieldKey]: columnName }));
  };

  const handleRemoveImport = (id: string) => {
    setSavedImports((prev) => prev.filter((dataset) => dataset.id !== id));
  };

  const handleSubmit = () => {
    if (!parsedRows.length) {
      setLoadError("Please upload a valid CSV file before saving.");
      return;
    }

    const imported = parsedRows.map(row => {
      const result: Record<string, string> = {};
      fieldPrompts.forEach((field) => {
        const column = mapping[field.key] || "";
        result[field.key] = column ? row[column] ?? "" : "";
      });
      result.uploadType = selectedDataType;
      result.formType = selectedDataType === "ssis" || selectedDataType === "aces" ? formType : "n/a";
      result.testPeriod = selectedDataType === "behavior" ? "posttest" : selectedDataType === "logfile" ? "not applicable" : selectedDataType === "demographics" ? "not applicable" : testPeriod;
      result.groupAssignment = selectedDataType === "demographics" ? groupAssignment : "n/a";
      if (selectedDataType === "state-test") {
        result.state = stateValue;
      }
      return result;
    });

    const summaryLines = [
      `Upload type: ${DATA_LABELS[selectedDataType]}`,
      `Form note: ${notes || "(none)"}`,
      selectedDataType === "demographics" ? `Group assignment: ${groupAssignment}` : null,
      selectedDataType === "demographics" ? null : `Test period: ${selectedDataType === "behavior" ? "posttest only" : selectedDataType === "logfile" ? "not applicable" : testPeriod}`,
      selectedDataType === "state-test" ? `State: ${stateValue}` : null,
      `File: ${fileName || "No file selected"}`,
      `Imported rows: ${imported.length}`,
      "Mapped columns:",
      ...fieldPrompts.map(field => `- ${field.label}: ${mapping[field.key] || "(not mapped)"}`),
    ].filter(Boolean) as string[];

    setSavedImports((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        label: `${DATA_LABELS[selectedDataType]} – ${fileName || "Untitled upload"}`,
        uploadType: selectedDataType,
        fileName: fileName || "Unnamed file",
        notes,
        testPeriod: selectedDataType === "behavior" ? "posttest" : selectedDataType === "logfile" ? "not applicable" : selectedDataType === "demographics" ? "not applicable" : testPeriod,
        groupAssignment: selectedDataType === "demographics" ? groupAssignment : "n/a",
        formType: selectedDataType === "ssis" || selectedDataType === "aces" ? formType : "n/a",
        importedRows: imported,
        summary: summaryLines.join("\n"),
        createdAt: new Date().toLocaleString(),
      },
    ]);
    setLoadError("");
    setImportSummary(summaryLines.join("\n"));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Import</CardTitle>
          <CardDescription>
            Upload ACES, SSIS-RS, behavior, state test, logfile, or demographics CSV data and map required columns.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <label className="text-sm font-medium">What are you uploading?</label>
              <Select value={selectedDataType} onValueChange={(value) => {
                setSelectedDataType(value as DataType);
                setMapping({});
                if (value === "behavior") {
                  setTestPeriod("posttest");
                } else {
                  setTestPeriod("pretest");
                }
              }}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose data type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aces">ACES rating scale</SelectItem>
                  <SelectItem value="ssis">SSIS-RS rating scale</SelectItem>
                  <SelectItem value="behavior">Behavior data</SelectItem>
                  <SelectItem value="state-test">State test score data</SelectItem>
                  <SelectItem value="logfile">Logfile data</SelectItem>
                  <SelectItem value="demographics">Demographics data</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedDataType === "demographics" ? null : selectedDataType === "behavior" ? (
              <div className="space-y-3">
                <label className="text-sm font-medium">Test period</label>
                <Badge variant="secondary">Posttest only</Badge>
              </div>
            ) : selectedDataType === "logfile" ? (
              <div className="space-y-3">
                <label className="text-sm font-medium">Test period</label>
                <Badge variant="secondary">Not applicable</Badge>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-sm font-medium">Test period</label>
                <Select value={testPeriod} onValueChange={setTestPeriod}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose pre/post" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEST_PERIODS.map(period => (
                      <SelectItem key={period.value} value={period.value}>{period.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {selectedDataType === "demographics" ? (
            <div className="space-y-3">
              <label className="text-sm font-medium">Group assignment</label>
              <Select value={groupAssignment} onValueChange={setGroupAssignment}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="treatment">Treatment</SelectItem>
                  <SelectItem value="control">Control</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            {(selectedDataType === "ssis" || selectedDataType === "aces") ? (
              <div className="space-y-3">
                <label className="text-sm font-medium">Form type</label>
                <Select value={formType} onValueChange={(value) => {
                  setFormType(value as FormType);
                  setMapping({});
                }}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Student or teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            {selectedDataType === "state-test" ? (
              <div className="space-y-3">
                <label className="text-sm font-medium">State</label>
                <Select value={stateValue} onValueChange={setStateValue}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose state" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATES.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Upload notes</label>
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Describe what this import contains, e.g. student group, semester, or data source"
              className="min-h-[120px]"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <label className="text-sm font-medium">Choose CSV file</label>
              <Input type="file" accept=".csv,text/csv" onChange={handleFileChange} />
              {fileName ? <Badge variant="secondary">Loaded file: {fileName}</Badge> : null}
              {loadError ? (
                <div className="rounded-md border border-destructive bg-red-50 p-3 text-sm text-destructive">
                  {loadError}
                </div>
              ) : null}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Detected columns</label>
              {headers.length > 0 ? (
                <div className="grid gap-1 rounded-md border bg-background p-3 text-sm">
                  {headers.map((header) => (
                    <div key={header} className="rounded-sm bg-muted px-2 py-1">{header}</div>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-border bg-muted p-4 text-sm text-muted-foreground">
                  Upload a CSV file to preview the first row of headers.
                </div>
              )}
            </div>
          </div>

          {parsedRows.length > 0 ? (
            <div className="rounded-md border bg-muted p-4 text-sm">
              <div className="mb-2 font-medium">Preview rows</div>
              <div className="overflow-auto rounded-md border bg-white">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      {headers.map((header) => (
                        <th key={header} className="border px-2 py-1">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.slice(0, 3).map((row, rowIndex) => (
                      <tr key={rowIndex} className={rowIndex % 2 === 0 ? "bg-slate-50" : "bg-white"}>
                        {headers.map((header) => (
                          <td key={header} className="border px-2 py-1">{row[header]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Field mapping</h3>
              <Badge variant="secondary">Required fields: {fieldPrompts.filter(f => f.required).length}</Badge>
            </div>
            <div className="grid gap-4">
              {fieldPrompts.map((field) => (
                <div key={field.key} className="grid gap-2 rounded-md border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{field.label}</p>
                      {field.required ? <p className="text-xs text-muted-foreground">Required</p> : null}
                    </div>
                  </div>
                  <Select value={mapping[field.key] || ""} onValueChange={(value) => handleMappingChange(field.key, value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Map to CSV column" />
                    </SelectTrigger>
                    <SelectContent>
                      {headers.length > 0 ? (
                        headers.map(header => (
                          <SelectItem key={header} value={header}>{header}</SelectItem>
                        ))
                      ) : (
                        <div className="p-3 text-sm text-muted-foreground">No headers available</div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Complete the mapping fields above and then save your import configuration.
              </p>
              <p className="text-sm text-muted-foreground">
                If the CSV contains multiple test waves, upload each file separately and choose the correct period.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => {
                setNotes("");
                setFileName("");
                setHeaders([]);
                setParsedRows([]);
                setMapping({});
                setLoadError("");
                setImportSummary("");
              }}>
                Reset
              </Button>
              <Button onClick={handleSubmit} disabled={!fileName || requiredFieldsMissing}>
                Save upload settings
              </Button>
            </div>
          </div>

          {importSummary ? (
            <div className="rounded-md border bg-muted p-4">
              <h4 className="mb-2 text-sm font-semibold">Import summary</h4>
              <pre className="whitespace-pre-wrap text-sm">{importSummary}</pre>
            </div>
          ) : null}

          {savedImports.length > 0 ? (
            <div className="rounded-md border bg-muted p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Saved datasets</h4>
                <Badge variant="secondary">{savedImports.length} saved</Badge>
              </div>

                <div className="overflow-x-auto rounded-md border bg-white">
                  <table className="min-w-full divide-y divide-border text-left text-sm">
                    <thead className="bg-slate-50 text-slate-700">
                      <tr>
                        <th className="border px-3 py-2">CSV file</th>
                        <th className="border px-3 py-2">Upload type</th>
                        <th className="border px-3 py-2">Test period</th>
                        {hasDemographicsUpload ? <th className="border px-3 py-2">Group</th> : null}
                        <th className="border px-3 py-2">Form type</th>
                        <th className="border px-3 py-2">Uploaded</th>
                        <th className="border px-3 py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-white">
                      {savedImports.map((dataset) => (
                        <tr
                          key={dataset.id}
                          className="hover:bg-slate-50"
                          title={dataset.notes || "No upload notes provided."}
                        >
                          <td className="border px-3 py-3 align-top">{dataset.fileName}</td>
                          <td className="border px-3 py-3 align-top">{DATA_LABELS[dataset.uploadType]}</td>
                          <td className="border px-3 py-3 align-top">{dataset.testPeriod}</td>
                          {hasDemographicsUpload ? (
                            <td className="border px-3 py-3 align-top">
                              {dataset.uploadType === "demographics" ? dataset.groupAssignment : "-"}
                            </td>
                          ) : null}
                          <td className="border px-3 py-3 align-top">{dataset.formType}</td>
                          <td className="border px-3 py-3 align-top">{dataset.createdAt}</td>
                          <td className="border px-3 py-3 align-top text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                                  <Trash2 className="size-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete uploaded dataset?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will remove the uploaded data and make it unavailable to the dashboard.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleRemoveImport(dataset.id)}>
                                    Delete dataset
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
