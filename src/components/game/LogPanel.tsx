"use client";
import { useGame } from "@/contexts/GameContext";
import React from "react";
import { Button } from "../ui/button";

export default function LogPanel() {
  const { logs } = useGame();

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">📰 ЖУРНАЛ СОБЫТИЙ</h2>
      <div className="space-y-4">
        {logs.map((log) => (
          <div key={log.id}>
              <p>
                  <span className="font-bold">День {log.day}:</span> {log.message}
              </p>
              <hr className="mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
