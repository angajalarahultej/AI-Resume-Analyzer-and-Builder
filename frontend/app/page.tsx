"use client";

import { useState } from "react";
import axios from "axios";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [jobDescription, setJobDescription] = useState("");
  const [jobMatchResult, setJobMatchResult] = useState<any>(null);

  const uploadResume = async () => {
    if (!file) {
      alert("Please select a file");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);

      const response = await axios.post(
        "http://127.0.0.1:8000/upload",
        formData
      );

      setResult(response.data);

      console.log(response.data);
    } catch (error) {
      console.error(error);
      alert("Upload Failed");
    } finally {
      setLoading(false);
    }
  };

  const analyzeJobMatch = async () => {
    if (!result?.text) {
      alert("Upload resume first");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please enter a Job Description");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/match-job",
        {
          resume_text: result.text,
          job_description: jobDescription,
        }
      );

      setJobMatchResult(response.data);

      console.log(response.data);
    } catch (error) {
      console.error(error);
      alert("Job Match Failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-10 gap-6">
      <h1 className="text-4xl font-bold">
        AI Resume Builder
      </h1>

      {/* Upload Resume */}

      <div className="flex flex-col gap-4 items-center">
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setFile(e.target.files[0]);
            }
          }}
        />

        <button
          onClick={uploadResume}
          className="px-6 py-2 bg-black text-white rounded"
        >
          {loading ? "Uploading..." : "Upload Resume"}
        </button>
      </div>

      {/* ATS Results */}

      {result && (
        <div className="border p-5 rounded w-[700px]">
          <h2 className="text-2xl font-bold mb-4">
            ATS Score: {result.ats_score}
          </h2>

          <h3 className="font-semibold mb-2">
            Sections Found:
          </h3>

          <ul className="list-disc ml-6">
            {result.sections_found.map(
              (section: string, index: number) => (
                <li key={index}>{section}</li>
              )
            )}
          </ul>
        </div>
      )}

      {/* Job Description */}

      {result && (
        <div className="border p-5 rounded w-[700px]">
          <h2 className="text-xl font-bold mb-3">
            Job Description Match
          </h2>

          <textarea
            placeholder="Paste Job Description Here..."
            value={jobDescription}
            onChange={(e) =>
              setJobDescription(e.target.value)
            }
            className="border w-full p-3 rounded h-40"
          />

          <button
            onClick={analyzeJobMatch}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded"
          >
            Analyze Job Match
          </button>
        </div>
      )}

      {/* Job Match Results */}

      {jobMatchResult && (
        <div className="border p-5 rounded w-[700px]">
          <h2 className="text-2xl font-bold mb-4">
            Match Score: {jobMatchResult.match_score}%
          </h2>

          <div>
            <h3 className="font-semibold">
              Matched Skills
            </h3>

            <ul className="list-disc ml-6">
              {jobMatchResult.matched_skills.map(
                (skill: string, index: number) => (
                  <li key={index}>{skill}</li>
                )
              )}
            </ul>
          </div>

          <div className="mt-4">
            <h3 className="font-semibold">
              Missing Skills
            </h3>

            <ul className="list-disc ml-6">
              {jobMatchResult.missing_skills.map(
                (skill: string, index: number) => (
                  <li key={index}>{skill}</li>
                )
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}