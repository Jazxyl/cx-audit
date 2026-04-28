import { useState, useRef, useEffect } from "react";

// ── KPI AUDIT COMPONENT ─────────────────────────────────────────────────────

const SLA_RUBRIC = {
  Overall: {
    "Tickets Handled Per Agent Per Day": {
      weight: 20, unit: "tickets/day",
      Low:    [{score:5,min:40,max:999999},{score:4,min:35,max:39},{score:3,min:30,max:34},{score:2,min:20,max:29},{score:1,min:0,max:19.9}],
      Medium: [{score:5,min:70,max:999999},{score:4,min:63,max:69},{score:3,min:55,max:62},{score:2,min:40,max:54},{score:1,min:0,max:39.9}],
      High:   [{score:5,min:100,max:999999},{score:4,min:90,max:99},{score:3,min:80,max:89},{score:2,min:60,max:79},{score:1,min:0,max:59.9}],
    }
  },
  Email: {
    "First Response Time (hours)": { weight:20, unit:"hours", lowerIsBetter:true, Low:[{score:5,min:0,max:1},{score:4,min:1.1,max:1.5},{score:3,min:1.6,max:2},{score:2,min:2.1,max:2.5},{score:1,min:2.6,max:999999}], Medium:[{score:5,min:0,max:1.5},{score:4,min:1.6,max:2.3},{score:3,min:2.4,max:3},{score:2,min:3.1,max:4},{score:1,min:4.1,max:999999}], High:[{score:5,min:0,max:1.5},{score:4,min:1.6,max:2.3},{score:3,min:2.4,max:3},{score:2,min:3.1,max:4},{score:1,min:4.1,max:999999}] },
    "Ticket Resolution Time (hours)": { weight:20, unit:"hours", lowerIsBetter:true, Low:[{score:5,min:0,max:2.5},{score:4,min:2.6,max:3.5},{score:3,min:3.6,max:4},{score:2,min:4.1,max:5.5},{score:1,min:5.6,max:999999}], Medium:[{score:5,min:0,max:5},{score:4,min:5.1,max:7},{score:3,min:7.1,max:8},{score:2,min:8.1,max:10},{score:1,min:10.1,max:999999}], High:[{score:5,min:0,max:8},{score:4,min:8.1,max:10},{score:3,min:10.1,max:12},{score:2,min:12.1,max:15},{score:1,min:15.1,max:999999}] },
    "Avg. Monthly Team QA Score": { weight:15, unit:"%", Low:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], Medium:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], High:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}] },
    "Avg. CSAT Rating": { weight:15, unit:"/5", Low:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], Medium:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], High:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}] },
    "Total # of Open Tickets": { weight:5, unit:"% of daily inflow", lowerIsBetter:true, Low:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], Medium:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], High:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}] },
    "Number of Tickets > 24 Hours Old": { weight:5, unit:"% of open tickets", lowerIsBetter:true, Low:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}] },
  },
  "Live Chat": {
    "First Response Time (seconds)": { weight:20, unit:"seconds", lowerIsBetter:true, Low:[{score:5,min:0,max:15},{score:4,min:15.1,max:20},{score:3,min:20.1,max:30},{score:2,min:30.1,max:45},{score:1,min:45.1,max:999999}], Medium:[{score:5,min:0,max:15},{score:4,min:15.1,max:20},{score:3,min:20.1,max:30},{score:2,min:30.1,max:45},{score:1,min:45.1,max:999999}], High:[{score:5,min:0,max:15},{score:4,min:15.1,max:20},{score:3,min:20.1,max:30},{score:2,min:30.1,max:45},{score:1,min:45.1,max:999999}] },
    "Ticket Resolution Time (minutes)": { weight:20, unit:"minutes", lowerIsBetter:true, Low:[{score:5,min:0,max:8},{score:4,min:8.1,max:12},{score:3,min:12.1,max:15},{score:2,min:15.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:8},{score:4,min:8.1,max:12},{score:3,min:12.1,max:15},{score:2,min:15.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:8},{score:4,min:8.1,max:12},{score:3,min:12.1,max:15},{score:2,min:15.1,max:20},{score:1,min:20.1,max:999999}] },
    "Avg. Monthly Team QA Score": { weight:20, unit:"%", Low:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], Medium:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], High:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}] },
    "Avg. CSAT Rating": { weight:15, unit:"/5", Low:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], Medium:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], High:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}] },
    "Total # of Open Tickets": { weight:3, unit:"% of daily inflow", lowerIsBetter:true, Low:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], Medium:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], High:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}] },
    "Number of Tickets > 24 Hours Old": { weight:2, unit:"% of open tickets", lowerIsBetter:true, Low:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}] },
  },
  "Social Media": {
    "First Response Time (minutes)": { weight:20, unit:"minutes", lowerIsBetter:true, Low:[{score:5,min:0,max:7},{score:4,min:7.1,max:12},{score:3,min:12.1,max:15},{score:2,min:15.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:10},{score:4,min:10.1,max:16},{score:3,min:16.1,max:20},{score:2,min:20.1,max:25},{score:1,min:25.1,max:999999}], High:[{score:5,min:0,max:15},{score:4,min:15.1,max:25},{score:3,min:25.1,max:30},{score:2,min:30.1,max:40},{score:1,min:40.1,max:999999}] },
    "Ticket Resolution Time (hours)": { weight:15, unit:"hours", lowerIsBetter:true, Low:[{score:5,min:0,max:2.5},{score:4,min:2.6,max:3.5},{score:3,min:3.6,max:4},{score:2,min:4.1,max:5.5},{score:1,min:5.6,max:999999}], Medium:[{score:5,min:0,max:4},{score:4,min:4.1,max:5.5},{score:3,min:5.6,max:6},{score:2,min:6.1,max:7.5},{score:1,min:7.6,max:999999}], High:[{score:5,min:0,max:5},{score:4,min:5.1,max:7},{score:3,min:7.1,max:8},{score:2,min:8.1,max:10},{score:1,min:10.1,max:999999}] },
    "Avg. Monthly Team QA Score": { weight:10, unit:"%", Low:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], Medium:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], High:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}] },
    "Avg. CSAT Rating": { weight:20, unit:"/5", Low:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], Medium:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], High:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}] },
    "Total # of Open Tickets": { weight:5, unit:"% of daily inflow", lowerIsBetter:true, Low:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], Medium:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], High:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}] },
    "Number of Tickets > 24 Hours Old": { weight:10, unit:"% of open tickets", lowerIsBetter:true, Low:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}] },
  },
  SMS: {
    "First Response Time (minutes)": { weight:20, unit:"minutes", lowerIsBetter:true, Low:[{score:5,min:0,max:7},{score:4,min:7.1,max:12},{score:3,min:12.1,max:15},{score:2,min:15.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:10},{score:4,min:10.1,max:16},{score:3,min:16.1,max:20},{score:2,min:20.1,max:25},{score:1,min:25.1,max:999999}], High:[{score:5,min:0,max:15},{score:4,min:15.1,max:25},{score:3,min:25.1,max:30},{score:2,min:30.1,max:40},{score:1,min:40.1,max:999999}] },
    "Ticket Resolution Time (hours)": { weight:20, unit:"hours", lowerIsBetter:true, Low:[{score:5,min:0,max:1},{score:4,min:1.1,max:1.5},{score:3,min:1.6,max:2},{score:2,min:2.1,max:3},{score:1,min:3.1,max:999999}], Medium:[{score:5,min:0,max:2.5},{score:4,min:2.6,max:3.5},{score:3,min:3.6,max:4},{score:2,min:4.1,max:5.5},{score:1,min:5.6,max:999999}], High:[{score:5,min:0,max:4},{score:4,min:4.1,max:5.5},{score:3,min:5.6,max:6},{score:2,min:6.1,max:7.5},{score:1,min:7.6,max:999999}] },
    "Avg. Monthly Team QA Score": { weight:10, unit:"%", Low:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], Medium:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], High:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}] },
    "Avg. CSAT Rating": { weight:20, unit:"/5", Low:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], Medium:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], High:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}] },
    "Total # of Open Tickets": { weight:5, unit:"% of daily inflow", lowerIsBetter:true, Low:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], Medium:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], High:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}] },
    "Number of Tickets > 24 Hours Old": { weight:5, unit:"% of open tickets", lowerIsBetter:true, Low:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}] },
  },
  Phone: {
    "First Response Time (seconds)": { weight:20, unit:"seconds", lowerIsBetter:true, Low:[{score:5,min:0,max:3},{score:4,min:3.1,max:5},{score:3,min:5.1,max:7},{score:2,min:7.1,max:10},{score:1,min:10.1,max:999999}], Medium:[{score:5,min:0,max:8},{score:4,min:8.1,max:12},{score:3,min:12.1,max:15},{score:2,min:15.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:15},{score:4,min:15.1,max:25},{score:3,min:25.1,max:30},{score:2,min:30.1,max:40},{score:1,min:40.1,max:999999}] },
    "Ticket Resolution Time (minutes)": { weight:15, unit:"minutes", lowerIsBetter:true, Low:[{score:5,min:0,max:6},{score:4,min:6.1,max:8},{score:3,min:8.1,max:10},{score:2,min:10.1,max:13},{score:1,min:13.1,max:999999}], Medium:[{score:5,min:0,max:6},{score:4,min:6.1,max:8},{score:3,min:8.1,max:10},{score:2,min:10.1,max:13},{score:1,min:13.1,max:999999}], High:[{score:5,min:0,max:6},{score:4,min:6.1,max:8},{score:3,min:8.1,max:10},{score:2,min:10.1,max:13},{score:1,min:13.1,max:999999}] },
    "Handle Time (minutes)": { weight:15, unit:"minutes", Low:[{score:5,min:4.5,max:5},{score:4,min:5.1,max:5.8},{score:3,min:5.9,max:6.5},{score:2,min:6.6,max:7.5},{score:1,min:0,max:4.4}], Medium:[{score:5,min:4.5,max:5},{score:4,min:5.1,max:5.8},{score:3,min:5.9,max:6.5},{score:2,min:6.6,max:7.5},{score:1,min:0,max:4.4}], High:[{score:5,min:4.5,max:5},{score:4,min:5.1,max:5.8},{score:3,min:5.9,max:6.5},{score:2,min:6.6,max:7.5},{score:1,min:0,max:4.4}] },
    "Avg. Monthly Team QA Score": { weight:15, unit:"%", Low:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], Medium:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}], High:[{score:5,min:96,max:999999},{score:4,min:93,max:95.9},{score:3,min:90,max:92.9},{score:2,min:85,max:89.9},{score:1,min:0,max:84.9}] },
    "Avg. CSAT Rating": { weight:10, unit:"/5", Low:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], Medium:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}], High:[{score:5,min:4.8,max:999999},{score:4,min:4.6,max:4.7},{score:3,min:4.5,max:4.5},{score:2,min:4.2,max:4.49},{score:1,min:0,max:4.19}] },
    "Total # of Open Tickets": { weight:3, unit:"% of daily inflow", lowerIsBetter:true, Low:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], Medium:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}], High:[{score:5,min:0,max:30},{score:4,min:30.1,max:60},{score:3,min:60.1,max:85},{score:2,min:85.1,max:110},{score:1,min:110.1,max:999999}] },
    "Number of Tickets > 24 Hours Old": { weight:2, unit:"% of open tickets", lowerIsBetter:true, Low:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], Medium:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}], High:[{score:5,min:0,max:2},{score:4,min:2.1,max:5},{score:3,min:5.1,max:10},{score:2,min:10.1,max:20},{score:1,min:20.1,max:999999}] },
  },
};

const CHANNEL_CONFIG = [
  { id: "Overall", label: "Overall", icon: "🌐", channelWeight: 20 },
  { id: "Email", label: "Email", icon: "📧", channelWeight: 30 },
  { id: "Live Chat", label: "Live Chat", icon: "💬", channelWeight: 20 },
  { id: "Social Media", label: "Social Media", icon: "📱", channelWeight: 15 },
  { id: "SMS", label: "SMS", icon: "💬", channelWeight: 10 },
  { id: "Phone", label: "Phone", icon: "📞", channelWeight: 25 },
];

function getAutoScore(channel, kpi, value, volume) {
  const rubric = SLA_RUBRIC[channel]?.[kpi];
  if (!rubric) return null;
  const tiers = rubric[volume] || rubric["Medium"];
  for (const tier of tiers) {
    if (value >= tier.min && value <= tier.max) return tier.score;
  }
  return 1;
}

function getScoreColor(score) {
  if (score >= 5) return "#2ebd7e";
  if (score >= 4) return "#7bc144";
  if (score >= 3) return "#f0a500";
  if (score >= 2) return "#ff6b4a";
  return "#c0392b";
}

function parseTimeInput(val, unit) {
  if (val === null || val === undefined || val === "") return null;
  const s = String(val).trim().toLowerCase();
  // If it's a plain number, return as-is
  if (/^\d+\.?\d*$/.test(s)) return parseFloat(s);
  const d = (s.match(/(\d+\.?\d*)\s*d/) || [])[1];
  const h = (s.match(/(\d+\.?\d*)\s*h/) || [])[1];
  const m = (s.match(/(\d+\.?\d*)\s*m(?!s)/) || [])[1];
  const sc = (s.match(/(\d+\.?\d*)\s*s/) || [])[1];
  const totalHours = (d ? parseFloat(d) * 24 : 0) + (h ? parseFloat(h) : 0) + (m ? parseFloat(m) / 60 : 0) + (sc ? parseFloat(sc) / 3600 : 0);
  if (totalHours === 0 && !d && !h && !m && !sc) return null;
  if (unit === "hours") return Math.round(totalHours * 100) / 100;
  if (unit === "minutes") return Math.round(totalHours * 60 * 100) / 100;
  if (unit === "seconds") return Math.round(totalHours * 3600 * 100) / 100;
  return totalHours;
}

function getPctColor(pct) {
  const p = parseFloat(pct);
  if (p >= 80) return "#2ebd7e";
  if (p >= 60) return "#7bc144";
  if (p >= 40) return "#f0a500";
  if (p >= 20) return "#ff6b4a";
  return "#c0392b";
}

function KPIAudit({ kpiData, setKpiData, volume, setVolume, channelEnabled, setChannelEnabled, onScoreChange }) {
  const [activeChannel, setActiveChannel] = useState("Email");

  // Setup inputs state (stored inside kpiData.setup)
  const setup = kpiData.setup || {};
  const setSetup = (key, val) => setKpiData(prev => ({ ...prev, setup: { ...prev.setup, [key]: val } }));

  const CHANNEL_CONFIG = [
    { id: "Email", label: "Email", icon: "📧", channelWeight: 30 },
    { id: "Live Chat", label: "Live Chat", icon: "💬", channelWeight: 20 },
    { id: "Social Media", label: "Social Media", icon: "📱", channelWeight: 15 },
    { id: "SMS", label: "SMS", icon: "💬", channelWeight: 10 },
    { id: "Phone", label: "Phone", icon: "📞", channelWeight: 25 },
  ];

  // SLA targets per volume (Score 3 = Adequate benchmark)
  const SLA_TARGETS = {
    Overall: { "Tickets Handled Per Agent Per Day": { Low: 40, Medium: 70, High: 100 } },
    Email: {
      "First Response Time (hours)": { Low: 2, Medium: 3, High: 3 },
      "Ticket Resolution Time (hours)": { Low: 4, Medium: 8, High: 12 },
      "Avg. Monthly Team QA Score": { Low: 90, Medium: 90, High: 90 },
      "Avg. CSAT Rating": { Low: 4.5, Medium: 4.5, High: 4.5 },
      "Total # of Open Tickets": { Low: "61–85% of avg daily inflow", Medium: "61–85% of avg daily inflow", High: "61–85% of avg daily inflow" },
      "Number of Tickets > 24 Hours Old": { Low: "5.1–10% of open tickets", Medium: "5.1–10% of open tickets", High: "5.1–10% of open tickets" },
    },
    "Live Chat": {
      "First Response Time (seconds)": { Low: 30, Medium: 30, High: 30 },
      "Ticket Resolution Time (minutes)": { Low: 15, Medium: 15, High: 15 },
      "Avg. Monthly Team QA Score": { Low: 90, Medium: 90, High: 90 },
      "Avg. CSAT Rating": { Low: 4.5, Medium: 4.5, High: 4.5 },
      "Total # of Open Tickets": { Low: "61–85% of avg daily inflow", Medium: "61–85% of avg daily inflow", High: "61–85% of avg daily inflow" },
      "Number of Tickets > 24 Hours Old": { Low: "5.1–10% of open tickets", Medium: "5.1–10% of open tickets", High: "5.1–10% of open tickets" },
    },
    "Social Media": {
      "First Response Time (minutes)": { Low: 15, Medium: 20, High: 30 },
      "Ticket Resolution Time (hours)": { Low: 4, Medium: 6, High: 8 },
      "Avg. Monthly Team QA Score": { Low: 90, Medium: 90, High: 90 },
      "Avg. CSAT Rating": { Low: 4.5, Medium: 4.5, High: 4.5 },
      "Total # of Open Tickets": { Low: "61–85% of avg daily inflow", Medium: "61–85% of avg daily inflow", High: "61–85% of avg daily inflow" },
      "Number of Tickets > 24 Hours Old": { Low: "5.1–10% of open tickets", Medium: "5.1–10% of open tickets", High: "5.1–10% of open tickets" },
    },
    SMS: {
      "First Response Time (minutes)": { Low: 15, Medium: 20, High: 30 },
      "Ticket Resolution Time (hours)": { Low: 2, Medium: 4, High: 6 },
      "Avg. Monthly Team QA Score": { Low: 90, Medium: 90, High: 90 },
      "Avg. CSAT Rating": { Low: 4.5, Medium: 4.5, High: 4.5 },
      "Total # of Open Tickets": { Low: "61–85% of avg daily inflow", Medium: "61–85% of avg daily inflow", High: "61–85% of avg daily inflow" },
      "Number of Tickets > 24 Hours Old": { Low: "5.1–10% of open tickets", Medium: "5.1–10% of open tickets", High: "5.1–10% of open tickets" },
    },
    Phone: {
      "First Response Time (seconds)": { Low: 6, Medium: 15, High: 30 },
      "Ticket Resolution Time (minutes)": { Low: 10, Medium: 10, High: 10 },
      "Handle Time (minutes)": { Low: 6, Medium: 6, High: 6 },
      "Avg. Monthly Team QA Score": { Low: 90, Medium: 90, High: 90 },
      "Avg. CSAT Rating": { Low: 4.5, Medium: 4.5, High: 4.5 },
      "Total # of Open Tickets": { Low: "61–85% of avg daily inflow", Medium: "61–85% of avg daily inflow", High: "61–85% of avg daily inflow" },
      "Number of Tickets > 24 Hours Old": { Low: "5.1–10% of open tickets", Medium: "5.1–10% of open tickets", High: "5.1–10% of open tickets" },
    },
  };

  const handleInput = (channel, kpi, value) => {
    setKpiData(prev => ({ ...prev, [channel]: { ...prev[channel], [kpi]: value } }));
  };

  const channelScore = (channelId) => {
    const kpis = SLA_RUBRIC[channelId];
    if (!kpis) return null;
    const active = Object.entries(kpis).filter(([kpi]) => channelEnabled[`${channelId}__${kpi}__enabled`] !== false);
    let weightedSum = 0;

    // Sum(score * weight) for visible KPIs
    const timeKPIKeys = ["First Response Time (hours)", "First Response Time (seconds)", "First Response Time (minutes)", "Ticket Resolution Time (hours)", "Ticket Resolution Time (minutes)", "Handle Time (minutes)"];
    for (const [kpi, config] of active) {
      let val;
      if (kpi === "Total # of Open Tickets") {
        // Use calculated %: rawOpenTickets / dailyInflow * 100
        const rawOpen = parseFloat(kpiData[channelId]?.["_rawOpenTickets"]);
        const created = parseFloat(setup[`${channelId}_created`]);
        const auditD = (() => {
          if (!setup.startDate || !setup.endDate) return null;
          const s = new Date(setup.startDate), e = new Date(setup.endDate);
          const d = Math.round((e - s) / (1000 * 60 * 60 * 24));
          return d > 0 ? d : null;
        })();
        const inflow = (!isNaN(created) && auditD) ? created / auditD : null;
        val = (inflow && !isNaN(rawOpen)) ? rawOpen / inflow * 100 : NaN;
      } else if (kpi === "Number of Tickets > 24 Hours Old") {
        // Use calculated %: raw24hrs / rawOpenTickets * 100
        const raw24 = parseFloat(kpiData[channelId]?.["_raw24hrs"]);
        const rawOpen = parseFloat(kpiData[channelId]?.["_rawOpenTickets"]);
        if (!isNaN(raw24)) { val = raw24 === 0 ? 0 : (!isNaN(rawOpen) && rawOpen > 0 ? raw24 / rawOpen * 100 : NaN); } else { val = NaN; }
      } else if (timeKPIKeys.includes(kpi)) {
        val = parseTimeInput(kpiData[channelId]?.[kpi], config.unit);
      } else {
        val = parseFloat(kpiData[channelId]?.[kpi]);
      }
      if (val === null || val === undefined || val === "" || isNaN(val)) continue;
      const score = getAutoScore(channelId, kpi, val, volume);
      if (score !== null) weightedSum += score * config.weight;
    }

    // Redistribute weights among enabled KPIs (adjusted weight = weight / enabledTotal * 80)
    // Then channel % = sum(score * adjustedWeight/80) / 5 * 100
    const enabledTotal = active.reduce((sum, [, c]) => sum + c.weight, 0);
    if (enabledTotal === 0) return null;
    return weightedSum > 0 ? (weightedSum / enabledTotal / 5 * 100).toFixed(1) : null;
  };

  const overallKPIScore = () => {
    // Pillar score = sum(channelScore * channelWeight/100) + overallTicketsScore * 20/100
    // Channel weights sum to 100%, Tickets Replied = 20% on top... 
    // Wait - channels sum to 100% already so Overall must replace part of it
    // From spreadsheet: Overall=20%, channels total=100% but weighted by channel weight
    // Pillar = sum(channelScore * channelWeight/100 * 0.80) + overallScore/5 * 20
    // Actually: channels contribute 80% of pillar, Overall contributes 20%
    let channelSum = 0, channelWeightTotal = 0;
    for (const ch of CHANNEL_CONFIG) {
      if (channelEnabled[ch.id] === false) continue;
      const s = channelScore(ch.id);
      if (s !== null) {
        channelSum += parseFloat(s) * ch.channelWeight;
        channelWeightTotal += ch.channelWeight;
      }
    }
    // Channels contribute up to 80% of pillar score
    const channelPct = channelWeightTotal > 0 ? (channelSum / channelWeightTotal) * 0.80 : 0;

    // Tickets Replied contributes up to 20% of pillar score
    let overallPct = 0;
    const replied = parseFloat(setup.ticketsReplied);
    const agents = parseFloat(setup.numAgents);
    const auditDays = (() => {
      if (!setup.startDate || !setup.endDate) return null;
      const s = new Date(setup.startDate), e = new Date(setup.endDate);
      const d = Math.round((e - s) / (1000 * 60 * 60 * 24));
      return d > 0 ? d : null;
    })();
    if (!isNaN(replied) && !isNaN(agents) && agents > 0 && auditDays) {
      const ticketsVal = replied / agents / auditDays;
      const ts = getAutoScore("Overall", "Tickets Handled Per Agent Per Day", ticketsVal, volume);
      if (ts !== null) overallPct = (ts / 5) * 20;
    }

    const total = channelPct + overallPct;
    return total > 0 ? total.toFixed(1) : null;
  };

  const kpiScoreVal = overallKPIScore();
  useEffect(() => { if (onScoreChange) onScoreChange(kpiScoreVal); }, [kpiScoreVal]);

  const ch = CHANNEL_CONFIG.find(c => c.id === activeChannel);
  const kpis = SLA_RUBRIC[activeChannel] || {};
  const chScore = channelScore(activeChannel);
  const kpiScore = overallKPIScore();

  const inputStyle = {
    width: "100%", padding: "0.55rem 0.75rem", background: "#0d0d0d",
    border: "1px solid #333", borderRadius: 7, color: "#fff",
    fontSize: "0.88rem", outline: "none", fontFamily: "'Montserrat', sans-serif",
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── SETUP CARD ── */}
      <div style={{ background: "#0f1a0f", border: "1px solid #1a3a1a", borderRadius: 12, padding: "1.25rem 1.5rem", marginBottom: "1.5rem" }}>
        <div style={{ fontSize: "0.72rem", color: "#7bc144", letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600, marginBottom: "1rem" }}>
          📋 Client Performance Input
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
          {[
            { label: "Start Date", key: "startDate", type: "date" },
            { label: "End Date", key: "endDate", type: "date" },
            { label: "Number of Agents", key: "numAgents", type: "number", placeholder: "" },
            { label: "Tickets Replied", key: "ticketsReplied", type: "number", placeholder: "" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <div style={{ fontSize: "0.7rem", color: "#888", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
              <input type={type} value={setup[key] || ""} onChange={e => setSetup(key, e.target.value)}
                placeholder={placeholder} style={inputStyle} />
            </div>
          ))}
          <div>
            <div style={{ fontSize: "0.7rem", color: "#888", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>Total Audit Days</div>
            <div style={{
              padding: "0.55rem 0.75rem", background: "#0a0a0a", border: "1px solid #222",
              borderRadius: 7, color: setup.startDate && setup.endDate ? "#7bc144" : "#555",
              fontSize: "0.88rem", fontFamily: "'Montserrat', sans-serif", fontWeight: 600,
            }}>
              {(() => {
                if (!setup.startDate || !setup.endDate) return "—";
                const start = new Date(setup.startDate);
                const end = new Date(setup.endDate);
                if (end < start) return "Invalid";
                const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
                return days + " days";
              })()}
            </div>
          </div>
        </div>

        {/* Per-channel ticket inputs */}
        <div style={{ fontSize: "0.7rem", color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.6rem" }}>
          Channel Ticket Data
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "0.4rem 0.5rem", color: "#666", fontWeight: 500 }}>Channel</th>
                <th style={{ textAlign: "center", padding: "0.4rem 0.75rem", color: "#666", fontWeight: 500, minWidth: 130 }}>Created Tickets</th>
                <th style={{ textAlign: "center", padding: "0.4rem 0.75rem", color: "#666", fontWeight: 500, minWidth: 130 }}>Avg. Daily Inflow <span style={{color:"#555", fontSize:"0.65rem"}}>(auto)</span></th>
              </tr>
            </thead>
            <tbody>
              {["Email", "Live Chat", "Social Media", "SMS", "Phone"].map(ch => (
                <tr key={ch}>
                  <td style={{ padding: "0.35rem 0.5rem", color: "#aaa" }}>{ch}</td>
                  <td style={{ padding: "0.35rem 0.5rem", textAlign: "center" }}>
                    <input type="number" value={setup[`${ch}_created`] || ""} onChange={e => setSetup(`${ch}_created`, e.target.value)}
                      placeholder="0" style={{ ...inputStyle, width: 120, textAlign: "center" }} />
                  </td>
                  <td style={{ padding: "0.35rem 0.5rem", textAlign: "center" }}>
                    {(() => {
                      const created = parseFloat(setup[`${ch}_created`]);
                      const auditDays = (() => {
                        if (!setup.startDate || !setup.endDate) return null;
                        const s = new Date(setup.startDate), e = new Date(setup.endDate);
                        return Math.round((e - s) / (1000 * 60 * 60 * 24));
                      })();
                      const inflow = (!isNaN(created) && auditDays > 0) ? (created / auditDays).toFixed(1) : null;
                      return (
                        <div style={{ padding: "0.55rem 0.75rem", background: "#0a0a0a", border: "1px solid #222", borderRadius: 7, color: inflow ? "#7bc144" : "#555", fontSize: "0.88rem", fontFamily: "'Montserrat', sans-serif", fontWeight: 600, width: 120, textAlign: "center", display: "inline-block" }}>
                          {inflow ?? "—"}
                        </div>
                      );
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── OVERALL KPI ROW ── */}
      {(() => {
        const replied = parseFloat(setup.ticketsReplied);
        const agents = parseFloat(setup.numAgents);
        const auditDays = (() => {
          if (!setup.startDate || !setup.endDate) return null;
          const s = new Date(setup.startDate), e = new Date(setup.endDate);
          const d = Math.round((e - s) / (1000 * 60 * 60 * 24));
          return d > 0 ? d : null;
        })();
        const autoVal = (!isNaN(replied) && !isNaN(agents) && agents > 0 && auditDays)
          ? (replied / agents / auditDays).toFixed(2) : null;
        const score = autoVal ? getAutoScore("Overall", "Tickets Handled Per Agent Per Day", parseFloat(autoVal), volume) : null;
        const scoreColor = score ? getScoreColor(score) : "#444";
        const slaTarget = SLA_TARGETS["Overall"]?.["Tickets Handled Per Agent Per Day"]?.[volume];
        return (
          <div style={{
            background: "#111", border: "1px solid #1e1e1e", borderRadius: 10, padding: "1rem 1.25rem",
            borderLeft: "3px solid #222",
            display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap",
            marginBottom: "1.5rem",
          }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ color: "#ddd", fontSize: "0.88rem", fontWeight: 500 }}>Tickets Handled Per Agent Per Day</div>
              <div style={{ fontSize: "0.7rem", color: "#555", marginTop: 2 }}>
                Overall · Weight: 20% (applied to all channels) · SLA: <span style={{ color: "#888" }}>{slaTarget ?? "—"} tickets/day</span>
                
              </div>
            </div>
            <div style={{ width: 130, padding: "0.55rem 0.85rem", background: "#0a0a0a", border: "1px solid #222", borderRadius: 7, color: autoVal ? "#7bc144" : "#555", fontSize: "0.9rem", fontFamily: "'Montserrat', sans-serif", textAlign: "center", fontWeight: 600 }}>
              {autoVal ?? "—"}
            </div>
            {score ? (
              <div style={{ minWidth: 70, textAlign: "center", padding: "0.4rem 0.75rem", background: scoreColor + "22", border: `1px solid ${scoreColor}44`, borderRadius: 8, color: scoreColor, fontWeight: 700, fontSize: "0.9rem" }}>
                {score}/5
              </div>
            ) : (
              <div style={{ minWidth: 70, textAlign: "center", color: "#444", fontSize: "0.8rem" }}>—</div>
            )}
          </div>
        );
      })()}

      {/* ── VOLUME + SCORE ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.78rem", color: "#888", textTransform: "uppercase", letterSpacing: "0.1em" }}>Volume:</span>
          {["Low", "Medium", "High"].map(v => (
            <button key={v} onClick={() => setVolume(v)} style={{
              padding: "0.35rem 1rem", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem", fontWeight: 600,
              border: volume === v ? "2px solid #ffffff44" : "2px solid #2a2a2a",
              background: volume === v ? "#ffffff11" : "transparent",
              color: volume === v ? "#fff" : "#666", transition: "all 0.15s",
            }}>{v}</button>
          ))}

        </div>

      </div>

      {/* ── CHANNEL TABS ── */}
      <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {CHANNEL_CONFIG.map(c => {
          const isActive = activeChannel === c.id;
          const isEnabled = channelEnabled[c.id] !== false;
          const s = channelScore(c.id);
          return (
            <button key={c.id} onClick={() => setActiveChannel(c.id)} style={{
              padding: "0.5rem 0.9rem", borderRadius: 8, cursor: "pointer", fontSize: "0.78rem", fontWeight: isActive ? 600 : 400,
              border: isActive ? "1.5px solid #ffffff44" : "1.5px solid #222",
              background: isActive ? "#1a1a1a" : "transparent",
              color: !isEnabled ? "#444" : isActive ? "#fff" : "#888",
              display: "flex", alignItems: "center", gap: 5, transition: "all 0.15s",
              textDecoration: !isEnabled ? "line-through" : "none",
            }}>
              <span>{c.icon}</span><span>{c.label}</span>
              {s && isEnabled && (() => { const pct = parseFloat(s); return <span style={{ fontSize: "0.68rem", background: getPctColor(pct) + "33", color: getPctColor(pct), borderRadius: 8, padding: "1px 6px" }}>{pct}%</span>; })()}
            </button>
          );
        })}
      </div>

      {/* ── CHANNEL HEADER ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
        <div>
          <h3 style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.4rem", fontWeight: 700, margin: 0 }}>
            {ch?.icon} {ch?.label}
          </h3>
          <div style={{ fontSize: "0.72rem", color: "#666", marginTop: 3 }}>Volume: {volume} · SLA targets auto-applied</div>
        </div>
        {activeChannel !== "Overall" && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.78rem", color: "#888" }}>Applicable</span>
            <div onClick={() => setChannelEnabled(prev => ({ ...prev, [activeChannel]: prev[activeChannel] === false ? true : false }))}
              style={{ width: 44, height: 24, borderRadius: 12, cursor: "pointer", transition: "background 0.2s", background: channelEnabled[activeChannel] !== false ? "#7bc144" : "#333", position: "relative" }}>
              <div style={{ position: "absolute", top: 3, left: channelEnabled[activeChannel] !== false ? 22 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
            </div>
          </div>
        )}
      </div>

      {/* ── KPI ROWS ── */}
      {channelEnabled[activeChannel] !== false ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {Object.entries(kpis).map(([kpi, config]) => {
            const isOverallAutoCalc = false;
            const isOpenTickets = kpi === "Total # of Open Tickets";
            const is24hrs = kpi === "Number of Tickets > 24 Hours Old";

            const auditDays = (() => {
              if (!setup.startDate || !setup.endDate) return null;
              const s = new Date(setup.startDate), e = new Date(setup.endDate);
              const d = Math.round((e - s) / (1000 * 60 * 60 * 24));
              return d > 0 ? d : null;
            })();

            // Raw inputs from consultant
            const rawOpenTickets = parseFloat(kpiData[activeChannel]?.["_rawOpenTickets"] ?? "");
            const raw24hrs = parseFloat(kpiData[activeChannel]?.["_raw24hrs"] ?? "");
            const dailyInflow = (() => {
              const created = parseFloat(setup[`${activeChannel}_created`]);
              if (!isNaN(created) && auditDays) return created / auditDays;
              return null;
            })();

            // Auto-calculated values
            const autoVal = (() => {
              if (isOverallAutoCalc) {
                const replied = parseFloat(setup.ticketsReplied);
                const agents = parseFloat(setup.numAgents);
                if (!isNaN(replied) && !isNaN(agents) && agents > 0 && auditDays)
                  return (replied / agents / auditDays).toFixed(2);
                return null;
              }
              if (isOpenTickets && dailyInflow && !isNaN(rawOpenTickets))
                return (rawOpenTickets / dailyInflow * 100).toFixed(1);
              if (is24hrs && !isNaN(raw24hrs)) {
                if (raw24hrs === 0) return "0.0";
                if (!isNaN(rawOpenTickets) && rawOpenTickets > 0)
                  return (raw24hrs / rawOpenTickets * 100).toFixed(1);
              }
              return null;
            })();

            const isAutoCalc = isOverallAutoCalc || isOpenTickets || is24hrs;
            const val = isAutoCalc ? (autoVal ?? "") : (kpiData[activeChannel]?.[kpi] ?? "");
            const isTimeBased = ["First Response Time (hours)", "First Response Time (seconds)", "First Response Time (minutes)", "Ticket Resolution Time (hours)", "Ticket Resolution Time (minutes)", "Handle Time (minutes)"].includes(kpi);
            const parsedVal = isTimeBased ? parseTimeInput(val, config.unit) : parseFloat(val);
            const numVal = parsedVal ?? NaN;
            const score = !isNaN(numVal) && val !== "" ? getAutoScore(activeChannel, kpi, numVal, volume) : null;
            const scoreColor = score ? getScoreColor(score) : "#444";
            const slaTarget = SLA_TARGETS[activeChannel]?.[kpi]?.[volume];

            // What raw input label to show
            const rawInputKey = isOpenTickets ? "_rawOpenTickets" : is24hrs ? "_raw24hrs" : null;
            const rawInputLabel = isOpenTickets ? "Open Tickets (count)" : is24hrs ? "Tickets > 24h (count)" : null;
            const rawInputVal = rawInputKey ? (kpiData[activeChannel]?.[rawInputKey] ?? "") : "";

            const kpiKey = `${activeChannel}__${kpi}__enabled`;
            const kpiEnabled = channelEnabled[kpiKey] !== false;

            return (
              <div key={kpi} style={{
                background: "#111", border: "1px solid #1e1e1e", borderRadius: 10, padding: "1rem 1.25rem",
                borderLeft: "3px solid #2a2a2a",
                opacity: kpiEnabled ? 1 : 0.45, transition: "opacity 0.2s",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ color: kpiEnabled ? "#ddd" : "#666", fontSize: "0.88rem", fontWeight: 500 }}>{kpi}</div>
                    <div style={{ fontSize: "0.7rem", color: "#555", marginTop: 2 }}>
                      Weight: {config.weight}% · SLA: <span style={{ color: "#888" }}>{slaTarget ?? "—"} {typeof slaTarget === "number" ? config.unit : ""}</span>
                                          </div>
                  </div>

                  {kpiEnabled && <>
                    {/* Raw input for open tickets / >24hrs */}
                    {rawInputKey ? (
                      <input
                        type="number" value={rawInputVal}
                        onChange={e => handleInput(activeChannel, rawInputKey, e.target.value)}
                        placeholder="Enter count"
                        style={{ width: 130, padding: "0.55rem 0.85rem", background: "#0d0d0d", border: "1px solid #333", borderRadius: 7, color: "#fff", fontSize: "0.9rem", outline: "none", fontFamily: "'Montserrat', sans-serif", textAlign: "center" }}
                      />
                    ) : isOverallAutoCalc ? (
                      <div style={{ width: 110, padding: "0.5rem 0.75rem", background: "#0a0a0a", border: "1px solid #222", borderRadius: 7, color: autoVal ? "#7bc144" : "#555", fontSize: "0.9rem", fontFamily: "'Montserrat', sans-serif", textAlign: "center", fontWeight: 600 }}>
                        {autoVal ?? "—"}
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                        <input
                          type="text" value={val}
                          onChange={e => handleInput(activeChannel, kpi, e.target.value)}
                          placeholder={isTimeBased ? "e.g. 2d 3h" : "Enter value"}
                          style={{ width: 130, padding: "0.55rem 0.85rem", background: "#0d0d0d", border: "1px solid #333", borderRadius: 7, color: "#fff", fontSize: "0.9rem", outline: "none", fontFamily: "'Montserrat', sans-serif", textAlign: "center" }}
                        />
                        {isTimeBased && !isNaN(numVal) && val && (
                          <div style={{ fontSize: "0.65rem", color: "#666" }}>{numVal} {config.unit}</div>
                        )}
                      </div>
                    )}

                    {/* Score badge */}
                    {score ? (
                      <div style={{ minWidth: 70, textAlign: "center", padding: "0.4rem 0.75rem", background: scoreColor + "22", border: `1px solid ${scoreColor}44`, borderRadius: 8, color: scoreColor, fontWeight: 700, fontSize: "0.9rem" }}>
                        {score}/5
                      </div>
                    ) : (
                      <div style={{ minWidth: 70, textAlign: "center", color: "#444", fontSize: "0.8rem" }}>—</div>
                    )}
                  </>}

                  {/* Applicable toggle */}
                  <div
                    onClick={() => setChannelEnabled(prev => ({ ...prev, [kpiKey]: !kpiEnabled }))}
                    title={kpiEnabled ? "Mark as N/A" : "Mark as Applicable"}
                    style={{ width: 36, height: 20, borderRadius: 10, cursor: "pointer", transition: "background 0.2s", background: kpiEnabled ? "#7bc144" : "#333", position: "relative", flexShrink: 0 }}>
                    <div style={{ position: "absolute", top: 2, left: kpiEnabled ? 18 : 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "3rem", color: "#555", border: "1px dashed #2a2a2a", borderRadius: 12 }}>
          Channel marked as <strong style={{ color: "#888" }}>Not Applicable</strong> — toggle on to enter data
        </div>
      )}
    </div>
  );
}


// 🔗 Paste your Google Apps Script Web App URL here after deployment
const APPS_SCRIPT_URL = "YOUR_APPS_SCRIPT_URL_HERE";

const CATEGORIES = [
  {
    id: "kpi",
    label: "KPI Performance",
    icon: "📊",
    color: "#2a1f00",
    accent: "#f0a500",
    weight: 40,
    questions: [
      { id: "kpi1", text: "Are KPIs clearly defined and documented?", weight: 20 },
      { id: "kpi2", text: "Are KPIs tracked on a regular cadence (weekly/monthly)?", weight: 20 },
      { id: "kpi3", text: "Is there a dashboard or reporting system in place?", weight: 20 },
      { id: "kpi4", text: "Are KPI targets aligned with business objectives?", weight: 20 },
      { id: "kpi5", text: "Are KPI results shared with relevant stakeholders?", weight: 20 },
    ],
  },
  {
    id: "cx",
    label: "CX Best Practices",
    icon: "🏆",
    color: "#001f1f",
    accent: "#00bfa6",
    weight: 35,
    questions: [
      { id: "cx1", text: "Does the brand have an existing and updated end-to-end customer journey map?", weight: 10, section: "Customer Journey Mapping" },
      { id: "cx2", text: "Are key lifecycle stages defined? (Awareness -> Purchase -> Retention)", weight: 10, section: "Customer Journey Mapping" },
      { id: "cx3", text: "Are key customer touchpoints mapped across the journey?", weight: 10, section: "Customer Journey Mapping" },
      { id: "cx4", text: "Are the pain points and friction areas documented?", weight: 10, section: "Customer Journey Mapping" },
      { id: "cx5", text: "Does each journey stage have clear ownership?", weight: 10, section: "Customer Journey Mapping" },
      { id: "cx6", text: "Does a Help Center exist, and are they customer friendly?", weight: 15, section: "Help Center and Knowledge Base" },
      { id: "cx7", text: "Are FAQs/Articles updated regularly?", weight: 15, section: "Help Center and Knowledge Base" },
      { id: "cx8", text: "Are the contents written in simple, easy-to-understand language?", weight: 15, section: "Help Center and Knowledge Base" },
      { id: "cx9", text: "Is the search functionality optimized?", weight: 15, section: "Help Center and Knowledge Base" },
      { id: "cx10", text: "Do High Volume ticket drivers have dedicated articles?", weight: 15, section: "Help Center and Knowledge Base" },
      { id: "cx11", text: "Do we have existing and regularly updated internal SOPs and guidelines?", weight: 20, section: "Internal Knowledge Base" },
      { id: "cx12", text: "Are documented decision trees or guided workflows in place to help agents consistently handle common, edge-case, and high-risk scenarios (e.g., Refunds, Warranty Claims, Exceptions, Escalations)?", weight: 20, section: "Internal Knowledge Base" },
      { id: "cx13", text: "Is documentation centralized and easy to navigate?", weight: 20, section: "Internal Knowledge Base" },
      { id: "cx14", text: "Does a review cadence of the SOPs exist?", weight: 20, section: "Internal Knowledge Base" },
      { id: "cx15", text: "Are multiple customer feedback sources actively collected and reviewed? (Satisfaction Scores, Reviews, SocMed feedback)", weight: 10, section: "VOC Management" },
      { id: "cx16", text: "Is NPS measured and tracked to assess customer advocacy and overall brand sentiment?", weight: 10, section: "VOC Management" },
      { id: "cx17", text: "Is there a VOC platform used to collect, analyze, and report customer feedback across channels?", weight: 10, section: "VOC Management" },
      { id: "cx18", text: "Are these feedback reviewed and analyzed on a regular basis?", weight: 10, section: "VOC Management" },
      { id: "cx19", text: "Are recurring themes or root causes formally documented?", weight: 10, section: "VOC Management" },
      { id: "cx20", text: "Are customer insights shared across relevant departments?", weight: 10, section: "VOC Management" },
      { id: "cx21", text: "Is there a closed-loop process for responding to customer feedback or concerns?", weight: 10, section: "VOC Management" },
      { id: "cx22", text: "Are trends in customer sentiments monitored over time?", weight: 10, section: "VOC Management" },
      { id: "cx23", text: "Do proactive communications exist for common disruptions? (Shipping delays, Outages, etc.)", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx24", text: "Is product or service information presented clearly to help customers make confident purchasing or usage decisions (e.g. Size Guides, Materials, Usage Instructions, Visual Explainers)?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx25", text: "Does the website or product experience include guided support tools designed to reduce customer effort (e.g. FAQs, Buying Guides, Quizzes, Fit Tools, Recommendation Tools)?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx26", text: "Does customer lifecycle messaging support retention and engagement?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx27", text: "Do customers receive updates before needing to ask for them?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx28", text: "Are there recovery strategies in place to rebuild customer confidence after negative experiences?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx29", text: "Are there loyalty, advocacy, or high-value customer engagement strategies implemented to strengthen long-term relationships?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx30", text: "Are preventive support initiatives or tools implemented to identify and reduce recurring customer issues?", weight: 10, section: "Proactive CX and Customer Relationship Management" },
      { id: "cx31", text: "Are Returns, Exchange, Warranty, Shipping, and Refund policies clearly documented and customer-friendly?", weight: 10, section: "Policy Clarity and Accessibility" },
      { id: "cx32", text: "Are policies easy to locate across website, checkout, and Help Center?", weight: 10, section: "Policy Clarity and Accessibility" },
      { id: "cx33", text: "Do their policies use simple and easy-to-understand language?", weight: 10, section: "Policy Clarity and Accessibility" },
      { id: "cx34", text: "Are policies consistent across channels and teams?", weight: 10, section: "Policy Clarity and Accessibility" },
      { id: "cx35", text: "Is the Order Tracking experience accurate, timely, and easy to access?", weight: 15, section: "Post Purchase Experience" },
      { id: "cx36", text: "Do customers receive proactive shipping and delivery updates?", weight: 15, section: "Post Purchase Experience" },
      { id: "cx37", text: "Is there a tool/platform in place to proactively identify and monitor order, shipping, or fulfillment issues (e.g., delays, failed deliveries) before customers reach out?", weight: 15, section: "Post Purchase Experience" },
      { id: "cx38", text: "Are there clear processes for lost, delayed, or damaged shipments?", weight: 15, section: "Post Purchase Experience" },
      { id: "cx39", text: "Are Returns and RMA workflows structured and documented?", weight: 15, section: "Post Purchase Experience" },
      { id: "cx40", text: "Are logistics partners and escalation procedures clearly defined?", weight: 15, section: "Post Purchase Experience" },
      { id: "cx41", text: "Are Escalation tiers and ownership clearly defined?", weight: 10, section: "Escalations and High Value Customer Management" },
      { id: "cx42", text: "Are there defined handling procedures for high-risk customer situations?", weight: 10, section: "Escalations and High Value Customer Management" },
      { id: "cx43", text: "Are VIP or Creator segmentation criteria clearly defined?", weight: 10, section: "Escalations and High Value Customer Management" },
      { id: "cx44", text: "Are white-glove service standards documented?", weight: 10, section: "Escalations and High Value Customer Management" },
      { id: "cx45", text: "Are there any eligibility guidelines for special perks or recovery gestures?", weight: 10, section: "Escalations and High Value Customer Management" },
      { id: "cx46", text: "Do priority support or fast-lane processes exist?", weight: 10, section: "Escalations and High Value Customer Management" }
    ],
  },
  {
    id: "helpdesk_automation",
    label: "Helpdesk & Automation",
    icon: "🎧",
    color: "#2a0f0a",
    accent: "#ff6b4a",
    weight: 25,
    questions: [
      { id: "hd1", text: "Is there a ticketing system in use?", weight: 10, section: "Helpdesk" },
      { id: "hd2", text: "Are SLA response times defined and monitored?", weight: 10, section: "Helpdesk" },
      { id: "hd3", text: "Is there a self-service knowledge base available?", weight: 10, section: "Helpdesk" },
      { id: "hd4", text: "Are support agents trained and certified on the product?", weight: 10, section: "Helpdesk" },
      { id: "hd5", text: "Is CSAT or NPS captured after support interactions?", weight: 10, section: "Helpdesk" },
      { id: "au1", text: "Are repetitive manual tasks identified and documented?", weight: 10, section: "Automation" },
      { id: "au2", text: "Is there automation tooling currently in use?", weight: 10, section: "Automation" },
      { id: "au3", text: "Are automation workflows monitored for failures?", weight: 10, section: "Automation" },
      { id: "au4", text: "Is there an automation roadmap or backlog?", weight: 10, section: "Automation" },
      { id: "au5", text: "Are automation outcomes measured (time saved, error reduction)?", weight: 10, section: "Automation" },
    ],
  },
];

const SCORE_OPTIONS = [
  { value: 0, label: "N/A", color: "#666" },
  { value: 1, label: "1 — Poor", color: "#c0392b" },
  { value: 2, label: "2 — Developing", color: "#ff6b4a" },
  { value: 3, label: "3 — Adequate", color: "#f0a500" },
  { value: 4, label: "4 — Good", color: "#7bc144" },
  { value: 5, label: "5 — Excellent", color: "#2ebd7e" },
];



function getScoreLabel(pct) {
  if (pct >= 80) return "Excellent";
  if (pct >= 60) return "Good";
  if (pct >= 40) return "Needs Improvement";
  return "Critical";
}

function ScoreRing({ pct, size = 80, stroke = 7 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color = getScoreColor(pct);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2a2a2a" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
    </svg>
  );
}

function SectionHeader({ section, cat, questions, naQuestions, setNaQuestions }) {
  const sectionQIds = questions.filter(q => q.section === section).map(q => q.id);
  const allNA = sectionQIds.every(id => naQuestions[id]);
  const toggleSection = () => {
    setNaQuestions(prev => {
      const next = { ...prev };
      sectionQIds.forEach(id => { next[id] = !allNA; });
      localStorage.setItem("audit_na", JSON.stringify(next));
      return next;
    });
  };
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "1.25rem 0 0.6rem", paddingBottom: "0.4rem", borderBottom: `1px solid ${cat.accent}33` }}>
      <div style={{ fontSize: "0.72rem", color: allNA ? "#444" : cat.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600 }}>
        {section}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
        <span style={{ fontSize: "0.68rem", color: "#555" }}>Applicable</span>
        <div onClick={toggleSection} style={{
          width: 36, height: 20, borderRadius: 10, cursor: "pointer", transition: "background 0.2s",
          background: !allNA ? "#7bc144" : "#2a2a2a", position: "relative", flexShrink: 0
        }}>
          <div style={{
            position: "absolute", top: 2, left: !allNA ? 18 : 2,
            width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s"
          }} />
        </div>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (username === "cxconsulting" && password === "cxccxc") {
      localStorage.setItem("audit_auth", "1");
      onLogin();
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d1214", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif", padding: "2rem", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Montserrat:wght@400;500;600&display=swap');
        @import url('https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap');
        * { box-sizing: border-box; }
        @keyframes aurora1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(120px,-80px) scale(1.3); } }
        @keyframes aurora2 { 0%,100% { transform: translate(0,0) scale(1.1); } 50% { transform: translate(-100px,120px) scale(0.85); } }
        @keyframes aurora3 { 0%,100% { transform: translate(0,0) scale(0.95); } 50% { transform: translate(80px,80px) scale(1.25); } }
        .aurora1 { animation: aurora1 6s ease-in-out infinite; }
        .aurora2 { animation: aurora2 8s ease-in-out infinite; }
        .aurora3 { animation: aurora3 5s ease-in-out infinite; }
        .login-input:focus { border-color: #00bfa6 !important; }
      `}</style>

      {/* Aurora blobs */}
      <div className="aurora1" style={{ position: "absolute", top: "-10%", left: "-10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(123,193,68,0.5) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
      <div className="aurora2" style={{ position: "absolute", bottom: "-15%", right: "-10%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,191,166,0.4) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none" }} />
      <div className="aurora3" style={{ position: "absolute", top: "40%", left: "30%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(240,165,0,0.15) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} />

      <div className="fade-in" style={{ width: 400, background: "rgba(15,15,15,0.85)", border: "1px solid #1e1e1e", borderRadius: 20, padding: "2.5rem 2.25rem", display: "flex", flexDirection: "column", gap: "1.25rem", backdropFilter: "blur(20px)", position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "0.25rem" }}>
          <div style={{ marginBottom: 8, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
              <span style={{ color: "#fff" }}>talent</span><span style={{ color: "#7bc144" }}>pop</span>
            </span>
          </div>
          <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", fontSize: "1.3rem", fontWeight: 700, color: "#fff" }}>CX Consulting</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.78rem", color: "#666", marginTop: 4 }}>Audit Tool · Sign In</div>
          <div style={{ width: 40, height: 2, background: "#2e7dbe", borderRadius: 2, margin: "0.75rem auto 0" }} />
        </div>

        {/* Username */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <label style={{ fontSize: "0.68rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>Username</label>
          <input className="login-input" type="text" value={username} onChange={e => { setUsername(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            style={{ padding: "0.65rem 0.85rem", background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: 8, color: "#fff", fontSize: "0.88rem", outline: "none", fontFamily: "'Montserrat', sans-serif", transition: "border-color 0.2s" }}
          />
        </div>

        {/* Password */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <label style={{ fontSize: "0.68rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>Password</label>
          <input className="login-input" type="password" value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            style={{ padding: "0.65rem 0.85rem", background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: 8, color: "#fff", fontSize: "0.88rem", outline: "none", fontFamily: "'Montserrat', sans-serif", transition: "border-color 0.2s" }}
          />
        </div>

        {error && <div style={{ fontSize: "0.78rem", color: "#ff6b4a", textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>{error}</div>}

        <button onClick={handleLogin} style={{ padding: "0.75rem", background: "linear-gradient(135deg, #00bfa6, #7bc144)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", marginTop: "0.25rem", letterSpacing: "0.02em" }}>
          Sign In &raquo;
        </button>

        <div style={{ textAlign: "center", fontSize: "0.68rem", color: "#333", fontFamily: "'DM Sans', sans-serif" }}>
          Authorized personnel only
        </div>
      </div>
    </div>
  );
}

export default function AuditTool() {
  const [authed, setAuthed] = useState(() => localStorage.getItem("audit_auth") === "1");
  const [confirmReset, setConfirmReset] = useState(false);
  const [kpiData, setKpiData] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem("audit_kpiData") || "{}");
      // Migrate: clear stale direct values for calculated KPIs
      const channels = ["Email", "Live Chat", "Social Media", "SMS", "Phone"];
      const calcKPIs = ["Total # of Open Tickets", "Number of Tickets > 24 Hours Old"];
      for (const ch of channels) {
        if (data[ch]) {
          for (const kpi of calcKPIs) delete data[ch][kpi];
        }
      }
      return data;
    } catch { return {}; }
  });
  const [volume, setVolume] = useState(() => localStorage.getItem("audit_volume") || "Medium");
  const [channelEnabled, setChannelEnabled] = useState(() => { try { return JSON.parse(localStorage.getItem("audit_channelEnabled") || "{}"); } catch { return {}; } });
  const [kpiScore, setKpiScore] = useState(null);
  const [showConsultantDropdown, setShowConsultantDropdown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [step, setStep] = useState(() => localStorage.getItem("audit_step") || "intro");
  const [activeCategory, setActiveCategory] = useState(() => parseInt(localStorage.getItem("audit_activeCategory") || "0"));
  const [scores, setScores] = useState(() => { try { return JSON.parse(localStorage.getItem("audit_scores") || "{}"); } catch { return {}; } });
  const [naQuestions, setNaQuestions] = useState(() => { try { return JSON.parse(localStorage.getItem("audit_na") || "{}"); } catch { return {}; } });
  const toggleNA = (qId) => setNaQuestions(prev => {
    const next = { ...prev, [qId]: !prev[qId] };
    localStorage.setItem("audit_na", JSON.stringify(next));
    return next;
  });
  const [notes, setNotes] = useState(() => { try { return JSON.parse(localStorage.getItem("audit_notes") || "{}"); } catch { return {}; } });
  const [clientName, setClientName] = useState(() => localStorage.getItem("audit_clientName") || "");
  const [consultantName, setConsultantName] = useState(() => localStorage.getItem("audit_consultantName") || "");
  const [auditDate, setAuditDate] = useState(() => localStorage.getItem("audit_auditDate") || new Date().toISOString().slice(0, 10));
  const reportRef = useRef();

  // Persist all state to localStorage whenever anything changes
  useEffect(() => { localStorage.setItem("audit_step", step); }, [step]);
  useEffect(() => { localStorage.setItem("audit_activeCategory", activeCategory); }, [activeCategory]);
  useEffect(() => { localStorage.setItem("audit_scores", JSON.stringify(scores)); }, [scores]);
  useEffect(() => { localStorage.setItem("audit_notes", JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem("audit_clientName", clientName); }, [clientName]);
  useEffect(() => { localStorage.setItem("audit_consultantName", consultantName); }, [consultantName]);
  useEffect(() => { localStorage.setItem("audit_auditDate", auditDate); }, [auditDate]);
  useEffect(() => { localStorage.setItem("audit_kpiData", JSON.stringify(kpiData)); }, [kpiData]);
  useEffect(() => { localStorage.setItem("audit_volume", volume); }, [volume]);
  useEffect(() => { localStorage.setItem("audit_channelEnabled", JSON.stringify(channelEnabled)); }, [channelEnabled]);

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError(false);
    const rows = [];
    for (const cat of CATEGORIES) {
      for (const q of cat.questions) {
        const s = scores[q.id];
        const opt = SCORE_OPTIONS.find(o => o.value === s);
        rows.push({
          client: clientName,
          consultant: consultantName,
          date: auditDate,
          category: cat.label,
          categoryWeight: cat.weight,
          question: q.text,
          questionWeight: q.weight,
          score: s !== undefined ? s : "",
          scoreLabel: opt ? opt.label : "",
          notes: notes[q.id] || "",
          section: q.section || "",
        });
      }
    }
    const payload = {
      clientName, consultantName, auditDate,
      overallScore: getOverallScore(),
      categoryScores: CATEGORIES.map(c => ({
        category: c.label,
        score: getCategoryScore(c),
        answered: getCategoryCompletion(c),
        total: c.questions.length,
      })),
      rows,
    };
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setSubmitted(true);
    } catch (e) {
      setSubmitError(true);
    }
    setSubmitting(false);
  }

  function handleReset() {
    clearSavedProgress();
    setScores({}); setNotes({}); setStep("intro");
    setActiveCategory(0); setClientName(""); setConsultantName("");
    setAuditDate(new Date().toISOString().slice(0, 10));
    setKpiData({}); setVolume("Medium"); setChannelEnabled({});
    setConfirmReset(false);
  }

  function confirmResetYes() { handleReset(); }

  function clearSavedProgress() {
    ["audit_step","audit_activeCategory","audit_scores","audit_notes","audit_clientName","audit_consultantName","audit_auditDate","audit_kpiData","audit_volume","audit_channelEnabled"]
      .forEach(k => localStorage.removeItem(k));
  }

  const setScore = (qid, val) => setScores(s => ({ ...s, [qid]: val }));
  const setNote = (qid, val) => setNotes(n => ({ ...n, [qid]: val }));

  function getCategoryScore(cat) {
    const applicable = cat.questions.filter(q => !naQuestions[q.id]);
    const answered = applicable.filter(q => scores[q.id] !== undefined && scores[q.id] !== 0);
    if (!answered.length) return null;
    // Redistribute weight among applicable questions only
    const applicableWeight = applicable.reduce((sum, q) => sum + q.weight, 0);
    const total = answered.reduce((sum, q) => sum + scores[q.id] * q.weight, 0);
    const maxTotal = answered.reduce((sum, q) => sum + 5 * q.weight, 0);
    return Math.round((total / maxTotal) * 100);
  }

  function getOverallScore() {
    let weightedSum = 0, totalWeight = 0;
    for (const cat of CATEGORIES) {
      const s = getCategoryScore(cat);
      if (s !== null) { weightedSum += s * cat.weight; totalWeight += cat.weight; }
    }
    return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : null;
  }

  function getCategoryCompletion(cat) {
    return cat.questions.filter(q => scores[q.id] !== undefined).length;
  }

  function totalAnswered() {
    return CATEGORIES.reduce((sum, cat) => sum + getCategoryCompletion(cat), 0);
  }

  const totalQuestions = CATEGORIES.reduce((sum, cat) => sum + cat.questions.length, 0);

  function handlePrint() {
    window.print();
  }

  function handleCSVExport() {
    const rows = [];
    // Header
    rows.push(["Client", "Consultant", "Date", "Category", "Category Weight (%)", "Question", "Question Weight (%)", "Score (0-5)", "Score Label", "Notes"]);
    for (const cat of CATEGORIES) {
      const catScore = getCategoryScore(cat);
      for (const q of cat.questions) {
        const s = scores[q.id];
        const opt = SCORE_OPTIONS.find(o => o.value === s);
        rows.push([
          clientName,
          consultantName,
          auditDate,
          cat.label,
          cat.weight,
          q.text,
          q.weight,
          s !== undefined ? s : "",
          opt ? opt.label : "",
          (notes[q.id] || "").replace(/,/g, ";"),
        ]);
      }
      // Category subtotal row
      rows.push(["", "", "", cat.label + " — SCORE", cat.weight, "", "", "", catScore !== null ? catScore + "%" : "N/A", ""]);
    }
    // Overall row
    const overall = getOverallScore();
    rows.push(["", "", "", "OVERALL SCORE", "", "", "", "", overall !== null ? overall + "%" : "N/A", ""]);

    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit_${clientName.replace(/\s+/g, "_")}_${auditDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const overallScore = getOverallScore();
  const cat = CATEGORIES[activeCategory];

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  if (!authed) return <LoginPage onLogin={() => setAuthed(true)} />;

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (step === "intro") {
    return (
      <div style={{
        minHeight: "100vh", background: "#0d1214", display: "flex",
        alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif",
        padding: "2rem", position: "relative", overflow: "hidden"
      }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Montserrat:wght@400;500;600&display=swap');
          @import url('https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap');
          * { box-sizing: border-box; }
          input, textarea, select { font-family: 'Montserrat', sans-serif; }
          .fade-in { animation: fadeIn 0.5s ease forwards; }
          @keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
          @keyframes aurora1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(120px,-80px) scale(1.3); } }
          @keyframes aurora2 { 0%,100% { transform: translate(0,0) scale(1.1); } 50% { transform: translate(-100px,120px) scale(0.85); } }
          @keyframes aurora3 { 0%,100% { transform: translate(0,0) scale(0.95); } 50% { transform: translate(80px,80px) scale(1.25); } }
          .aurora1 { animation: aurora1 6s ease-in-out infinite; }
          .aurora2 { animation: aurora2 8s ease-in-out infinite; }
          .aurora3 { animation: aurora3 5s ease-in-out infinite; }
          @media print {
            .no-print { display: none !important; }
            body { background: white !important; }
            .print-area { background: white !important; color: black !important; }
          }
        `}</style>
        {/* Aurora blobs */}
        <div className="aurora1" style={{ position: "absolute", top: "-10%", left: "-10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(123,193,68,0.5) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
        <div className="aurora2" style={{ position: "absolute", bottom: "-10%", right: "-5%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(123,193,68,0.4) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none" }} />
        <div className="aurora3" style={{ position: "absolute", top: "35%", left: "60%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(123,193,68,0.35) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} />
        <div className="fade-in" style={{ maxWidth: 540, width: "100%" }}>
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{ marginBottom: 16, display: "flex", justifyContent: "center", alignItems: "center" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
                <span style={{ color: "#fff" }}>talent</span><span style={{ color: "#7bc144" }}>pop</span>
              </span>
            </div>
            <h1 style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", fontSize: "2.8rem", fontWeight: 700, color: "#fff", margin: 0, lineHeight: 1.15 }}>
              CX Consulting<br /><span style={{ color: "#8c8c8c" }}>Assessment</span>
            </h1>
            <div style={{ width: 48, height: 2, background: "#2e7dbe", margin: "1.5rem auto" }} />
            <p style={{ color: "#999", fontSize: "0.95rem", lineHeight: 1.7, fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}>
              Evaluate your client's performance across KPI tracking, customer best practices, helpdesk operations, and automation maturity.
            </p>
          </div>
          <div style={{ background: "#161616", border: "1px solid #2a2a2a", borderRadius: 12, padding: "2rem" }}>
            {[
              { label: "Client Name", key: "client", val: clientName, set: (v) => setClientName(v.replace(/\b\w/g, c => c.toUpperCase())), placeholder: "e.g. TalentPop", tabIndex: 1 },
              { label: "Consultant Name", key: "consultant", val: consultantName, set: setConsultantName, placeholder: "Your name", isDropdown: true, tabIndex: 2 },
              { label: "Audit Date", key: "date", val: auditDate, set: setAuditDate, type: "date", tabIndex: 3 },
            ].map(({ label, val, set, placeholder, type, isDropdown, tabIndex }) => (
              <div key={label} style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
                  {label}
                </label>
                {isDropdown ? (
                  <div style={{ position: "relative" }}>
                    <div
                      onClick={() => setShowConsultantDropdown(v => !v)}
                      style={{
                        width: "100%", padding: "0.75rem 1rem", background: "#0d0d0d",
                        border: "1px solid #333", borderRadius: showConsultantDropdown ? "8px 8px 0 0" : 8,
                        color: val ? "#fff" : "#555", fontSize: "0.95rem", cursor: "pointer",
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        fontFamily: "'Montserrat', sans-serif",
                      }}>
                      <span>{val || "Select consultant"}</span>
                      <span style={{ fontSize: "0.7rem", color: "#666" }}>{showConsultantDropdown ? "▲" : "▼"}</span>
                    </div>
                    {showConsultantDropdown && (
                      <div style={{
                        position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100,
                        background: "#0d0d0d", border: "1px solid #333", borderTop: "none",
                        borderRadius: "0 0 8px 8px", overflow: "hidden",
                      }}>
                        {["Anna", "String", "Jemse", "Jazxyl"].map(name => (
                          <div
                            key={name}
                            onClick={() => { set(name); setShowConsultantDropdown(false); }}
                            style={{
                              padding: "0.75rem 1rem", color: val === name ? "#7bc144" : "#ccc",
                              fontSize: "0.95rem", cursor: "pointer", fontFamily: "'Montserrat', sans-serif",
                              background: val === name ? "#1a2a0a" : "transparent",
                              borderBottom: "1px solid #1a1a1a", transition: "background 0.15s",
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#1a1a1a"}
                            onMouseLeave={e => e.currentTarget.style.background = val === name ? "#1a2a0a" : "transparent"}
                          >
                            {name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    type={type || "text"}
                    value={val} onChange={e => set(e.target.value)}
                    placeholder={placeholder}
                    style={{
                      width: "100%", padding: "0.75rem 1rem", background: "#0d0d0d",
                      border: "1px solid #333", borderRadius: 8, color: "#fff",
                      fontSize: "0.95rem", outline: "none",
                    }}
                  />
                )}
              </div>
            ))}
            <button
              onClick={() => { if (clientName.trim() && consultantName) setStep("audit"); }}
              disabled={!clientName.trim() || !consultantName}
              style={{
                width: "100%", padding: "0.9rem", marginTop: 8,
                background: clientName.trim() && consultantName ? "#2e7dbe" : "#1a1a1a",
                color: clientName.trim() && consultantName ? "#fff" : "#555",
                border: "none", borderRadius: 8, fontSize: "0.95rem",
                fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                cursor: clientName.trim() && consultantName ? "pointer" : "not-allowed",
                letterSpacing: "0.05em", transition: "background 0.2s",
              }}>
              {Object.keys(scores).length > 0 ? "Resume Audit →" : "Begin Audit &raquo;"}
            </button>
            {Object.keys(scores).length > 0 && (
              <button
                onClick={() => {
                  clearSavedProgress();
                  setScores({}); setNotes({}); setStep("intro");
                  setActiveCategory(0); setClientName(""); setConsultantName("");
                  setAuditDate(new Date().toISOString().slice(0, 10));
                }}
                style={{
                  width: "100%", padding: "0.65rem", marginTop: 8,
                  background: "transparent", color: "#c0392b",
                  border: "1px solid #c0392b33", borderRadius: 8, fontSize: "0.82rem",
                  fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
                }}>
                🗑 Clear & Start New Audit
              </button>
            )}
            {Object.keys(scores).length > 0 && (
              <div style={{ marginTop: 10, padding: "0.6rem 0.9rem", background: "#0d2a1a", border: "1px solid #1a4a2a", borderRadius: 8, fontSize: "0.78rem", color: "#2ebd7e", textAlign: "center" }}>
                ✅ Saved progress found — {Object.keys(scores).length} questions answered for <strong>{clientName}</strong>
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: "2rem", marginTop: "2rem" }}>
            {CATEGORIES.map(c => (
              <div key={c.id} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.4rem" }}>{c.icon}</div>
                <div style={{ fontSize: "0.7rem", color: "#666", fontFamily: "'DM Sans', sans-serif", marginTop: 4 }}>{c.label.split(" ")[0]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── AUDIT ──────────────────────────────────────────────────────────────────
  if (step === "audit") {
    const completion = getCategoryCompletion(cat);
    const catScore = getCategoryScore(cat);

    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0d1214 0%, #0f1a1f 50%, #0d1214 100%)", fontFamily: "'DM Sans', sans-serif", padding: "0 0 4rem" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Montserrat:wght@400;500;600&display=swap');
          @import url('https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap');
          * { box-sizing: border-box; }
          textarea { font-family: 'DM Sans', sans-serif; resize: vertical; }
          .score-btn:hover { filter: brightness(1.2); }
          .nav-tab:hover { background: #1e1e1e !important; }
        `}</style>

        {/* Top bar */}
        <div style={{ background: "#111", borderBottom: "1px solid #222", padding: "1rem 2rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "0.7rem", color: "#666", letterSpacing: "0.15em", textTransform: "uppercase" }}>Audit</div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button onClick={() => setStep("intro")} style={{ padding: "0.4rem 0.9rem", background: "transparent", border: "1px solid #333", color: "#888", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem" }}>← Back</button>
            <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.1rem" }}>{clientName}</div>
          </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ fontSize: "0.82rem", color: "#888" }}>{totalAnswered()} / {totalQuestions} answered</div>
            <div style={{ width: 120, height: 4, background: "#222", borderRadius: 4 }}>
              <div style={{ width: `${(totalAnswered() / totalQuestions) * 100}%`, height: "100%", background: "#2e7dbe", borderRadius: 4, transition: "width 0.3s" }} />
            </div>
            <button
              onClick={() => setStep("review")}
              style={{
                padding: "0.5rem 1.2rem", background: "#2e7dbe", color: "#fff",
                border: "none", borderRadius: 6, fontSize: "0.82rem", cursor: "pointer", fontWeight: 500
              }}>
              Review →
            </button>
          </div>
        </div>

        <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1rem" }}>
          {/* Top bar with sign out */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "0.75rem" }}>
            <button onClick={() => { localStorage.removeItem("audit_auth"); window.location.reload(); }}
              style={{ fontSize: "0.7rem", color: "#555", background: "transparent", border: "1px solid #222", borderRadius: 6, padding: "0.25rem 0.75rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
              Sign Out
            </button>
          </div>

          {/* Category tabs */}
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem", flexWrap: "wrap" }}>
            {CATEGORIES.map((c, i) => {
              const done = getCategoryCompletion(c);
              const isActive = i === activeCategory;
              return (
                <button
                  key={c.id} className="nav-tab"
                  onClick={() => setActiveCategory(i)}
                  style={{
                    padding: "0.6rem 1.1rem", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.82rem", fontWeight: isActive ? 500 : 400, display: "flex", alignItems: "center", gap: 6,
                    border: isActive ? `1.5px solid ${c.accent}` : "1.5px solid #222",
                    background: isActive ? "#1a1a1a" : "transparent", color: isActive ? "#fff" : "#888",
                    transition: "all 0.15s",
                  }}>
                  <span>{c.icon}</span>
                  <span>{c.label}</span>

                </button>
              );
            })}
          </div>

          {/* Category header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <div>
              <h2 style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", margin: 0, fontSize: "1.6rem", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                {cat.icon} {cat.label}
                {cat.id === "kpi" && kpiScore && <span style={{ fontSize: "0.95rem", fontWeight: 700, color: getPctColor(kpiScore), background: getPctColor(kpiScore) + "22", border: `1px solid ${getPctColor(kpiScore)}44`, borderRadius: 8, padding: "0.2rem 0.75rem" }}>{kpiScore}%</span>}
              </h2>
              <div style={{ fontSize: "0.78rem", color: "#666", marginTop: 4 }}>
                Category weight: {cat.weight}% of overall score
              </div>
            </div>
            {catScore !== null && (
              <div style={{ textAlign: "center" }}>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <ScoreRing pct={catScore} size={72} stroke={6} />
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: 700, color: getScoreColor(catScore) }}>{catScore}%</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* KPI pillar uses auto-scoring component, others use manual questions */}
          {cat.id === "kpi" && (
            <KPIAudit
              kpiData={kpiData} setKpiData={setKpiData}
              volume={volume} setVolume={setVolume}
              channelEnabled={channelEnabled} setChannelEnabled={setChannelEnabled}
              onScoreChange={setKpiScore}
            />
          )}
          {cat.id !== "kpi" && <div>
            {cat.questions.map((q, qi) => {
              const isNA = !!naQuestions[q.id];
              const showSection = q.section && (qi === 0 || cat.questions[qi - 1]?.section !== q.section);
              return (
                <div key={q.id}>
                  {showSection && <SectionHeader section={q.section} cat={cat} questions={cat.questions} naQuestions={naQuestions} setNaQuestions={setNaQuestions} />}
                  <div style={{ background: isNA ? "#0a0a0a" : "#111", border: "1px solid #1e1e1e", borderRadius: 12, padding: "1.5rem", marginBottom: "1rem", borderLeft: "3px solid #222", opacity: isNA ? 0.5 : 1, transition: "opacity 0.2s" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.7rem", color: "#555", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Question {qi + 1} · Weight {q.weight}%</div>
                        <div style={{ color: isNA ? "#555" : "#ddd", fontSize: "0.95rem", lineHeight: 1.6, textDecoration: isNA ? "line-through" : "none" }}>{q.text}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                        {isNA && <span style={{ fontSize: "0.68rem", background: "#1e1e1e", color: "#555", padding: "2px 8px", borderRadius: 4, fontWeight: 600 }}>N/A</span>}
                        <span style={{ fontSize: "0.72rem", color: "#555" }}>Applicable</span>
                        <div onClick={() => toggleNA(q.id)} style={{ width: 44, height: 24, borderRadius: 12, cursor: "pointer", transition: "background 0.2s", background: !isNA ? "#7bc144" : "#2a2a2a", position: "relative", flexShrink: 0 }}>
                          <div style={{ position: "absolute", top: 3, left: !isNA ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
                        </div>
                      </div>
                    </div>
                    {!isNA && <div style={{ display: "flex", gap: "0.4rem", marginTop: "1rem", flexWrap: "wrap" }}>
                      {SCORE_OPTIONS.map(opt => (
                        <button key={opt.value} className="score-btn" onClick={() => setScore(q.id, opt.value)} style={{ padding: "0.4rem 0.85rem", borderRadius: 6, cursor: "pointer", fontSize: "0.8rem", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, transition: "all 0.15s", border: scores[q.id] === opt.value ? `2px solid ${opt.color}` : "2px solid #2a2a2a", background: scores[q.id] === opt.value ? opt.color : "#1a1a1a", color: scores[q.id] === opt.value ? "#fff" : "#666", boxShadow: scores[q.id] === opt.value ? `0 0 12px ${opt.color}88` : "none" }}>
                          {opt.label}
                        </button>
                      ))}
                    </div>}
                    {!isNA && <textarea placeholder="Add notes or observations… (optional)" value={notes[q.id] || ""} onChange={e => setNote(q.id, e.target.value)} rows={2} style={{ width: "100%", marginTop: "0.85rem", padding: "0.65rem 0.9rem", background: "#0d0d0d", border: "1px solid #252525", borderRadius: 8, color: "#bbb", fontSize: "0.85rem", outline: "none" }} />}
                  </div>
                </div>
              );
            })}
          </div>}
          {/* Prev / Reset / Next */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid #1a1a1a" }}>
            <button
              onClick={() => setActiveCategory(i => Math.max(0, i - 1))}
              disabled={activeCategory === 0}
              style={{
                padding: "0.65rem 1.4rem", background: "transparent", border: "1px solid #333",
                color: activeCategory === 0 ? "#333" : "#888", borderRadius: 8, cursor: activeCategory === 0 ? "not-allowed" : "pointer",
                fontFamily: "'DM Sans', sans-serif"
              }}>&laquo; Previous</button>
            <button onClick={handleReset} style={{ padding: "0.5rem 1.4rem", background: "transparent", border: "1px solid #c0392b44", color: "#c0392b", borderRadius: 8, cursor: "pointer", fontSize: "0.78rem", fontFamily: "'DM Sans', sans-serif" }}>
              Reset & Start New Audit
            </button>
            {activeCategory < CATEGORIES.length - 1
              ? <button onClick={() => setActiveCategory(i => i + 1)}
                  style={{ padding: "0.65rem 1.4rem", background: cat.accent, border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>
                  Next Category &raquo;
                </button>
              : <button onClick={() => setStep("review")}
                  style={{ padding: "0.65rem 1.4rem", background: "#2e7dbe", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>
                  Review Results &raquo;
                </button>
            }
          </div>
        </div>
      </div>
    );
  }

  // ── REVIEW ──────────────────────────────────────────────────────────────────
  if (step === "review") {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0d1214 0%, #0f1a1f 50%, #0d1214 100%)", fontFamily: "'DM Sans', sans-serif", padding: "0 0 4rem" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Montserrat:wght@400;500;600&display=swap'); * { box-sizing:border-box; }`}</style>
        <div style={{ background: "#111", borderBottom: "1px solid #222", padding: "1rem 2rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.1rem" }}>Review — {clientName}</div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button onClick={() => setStep("audit")} style={{ padding: "0.5rem 1.1rem", background: "transparent", border: "1px solid #333", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem" }}>&laquo; Edit</button>
            <button onClick={() => setStep("report")} style={{ padding: "0.5rem 1.2rem", background: "#2e7dbe", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem", fontWeight: 500 }}>Generate Report &raquo;</button>
          </div>
        </div>
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "2rem 1rem" }}>
          {/* Overall score */}
          {overallScore !== null && (
            <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 16, padding: "2rem", marginBottom: "2rem", display: "flex", alignItems: "center", gap: "2rem" }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <ScoreRing pct={overallScore} size={120} stroke={10} />
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ fontSize: "1.8rem", fontWeight: 700, color: getScoreColor(overallScore) }}>{overallScore}%</div>
                  <div style={{ fontSize: "0.65rem", color: "#888", letterSpacing: "0.1em", textTransform: "uppercase" }}>Overall</div>
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", fontSize: "1.7rem", fontWeight: 700, color: "#fff" }}>
                  {getScoreLabel(overallScore)}
                </div>
                <div style={{ color: "#888", fontSize: "0.88rem", marginTop: 6, lineHeight: 1.6 }}>
                  Weighted across {CATEGORIES.length} audit categories · {totalAnswered()} of {totalQuestions} questions answered
                </div>
              </div>
            </div>
          )}

          {/* Category breakdown */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {CATEGORIES.map(c => {
              const s = getCategoryScore(c);
              const done = getCategoryCompletion(c);
              return (
                <div key={c.id} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 12, padding: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <div>
                      <div style={{ fontSize: "1.1rem" }}>{c.icon}</div>
                      <div style={{ color: "#fff", fontWeight: 500, marginTop: 2 }}>{c.label}</div>
                      <div style={{ fontSize: "0.72rem", color: "#666", marginTop: 2 }}>Weight: {c.weight}% · {done}/{c.questions.length} answered</div>
                    </div>
                    {s !== null ? (
                      <div style={{ position: "relative" }}>
                        <ScoreRing pct={s} size={64} stroke={6} />
                        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: "0.95rem", fontWeight: 700, color: getScoreColor(s) }}>{s}%</span>
                        </div>
                      </div>
                    ) : <div style={{ fontSize: "0.8rem", color: "#555" }}>No data</div>}
                  </div>
                  <div style={{ width: "100%", height: 4, background: "#222", borderRadius: 4 }}>
                    <div style={{ width: `${s || 0}%`, height: "100%", background: s ? getScoreColor(s) : "#333", borderRadius: 4, transition: "width 0.4s" }} />
                  </div>
                </div>
              );
            })}
          </div>
          {/* Reset */}
          <div style={{ textAlign: "center", marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid #1a1a1a" }}>
            <button onClick={handleReset} style={{ padding: "0.5rem 1.4rem", background: "transparent", border: "1px solid #c0392b44", color: "#c0392b", borderRadius: 8, cursor: "pointer", fontSize: "0.78rem", fontFamily: "'DM Sans', sans-serif" }}>
              Reset & Start New Audit
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── REPORT ──────────────────────────────────────────────────────────────────
  if (step === "report") {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0d1214 0%, #0f1a1f 50%, #0d1214 100%)", fontFamily: "'DM Sans', sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Montserrat:wght@400;500;600&display=swap');
          @import url('https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap');
          * { box-sizing:border-box; }
          @media print {
            .no-print { display: none !important; }
            .print-bg { background: #fff !important; color: #111 !important; }
            body { background: white; }
          }
        `}</style>

        {/* Actions bar */}
        <div className="no-print" style={{ background: "#111", borderBottom: "1px solid #222", padding: "1rem 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff" }}>Audit Report — {clientName}</div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button onClick={() => setStep("review")} style={{ padding: "0.5rem 1.1rem", background: "transparent", border: "1px solid #333", color: "#aaa", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem" }}>← Back</button>
            <button onClick={handleCSVExport} style={{ padding: "0.5rem 1.3rem", background: "#2ebd7e", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem", fontWeight: 500 }}>
              ⬇ Export CSV
            </button>
            <button onClick={handlePrint} style={{ padding: "0.5rem 1.3rem", background: "#2e7dbe", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem", fontWeight: 500 }}>
              🖨 Save as PDF
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting || submitted || APPS_SCRIPT_URL === "YOUR_APPS_SCRIPT_URL_HERE"}
              style={{
                padding: "0.5rem 1.3rem",
                background: submitted ? "#27ae60" : APPS_SCRIPT_URL === "YOUR_APPS_SCRIPT_URL_HERE" ? "#333" : "#d4820a",
                color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontSize: "0.82rem", fontWeight: 500,
                opacity: submitting ? 0.7 : 1,
              }}>
              {submitted ? "✅ Saved to Sheets" : submitting ? "Saving..." : APPS_SCRIPT_URL === "YOUR_APPS_SCRIPT_URL_HERE" ? "📋 Submit (setup required)" : "📋 Submit to Sheets"}
            </button>
          </div>
        </div>

        {submitError && (
          <div style={{ maxWidth: 820, margin: "0.5rem auto 0", padding: "0 1rem" }}>
            <div style={{ background: "#2a0a0a", border: "1px solid #c0392b44", borderRadius: 8, padding: "0.6rem 1rem", fontSize: "0.82rem", color: "#c0392b" }}>
              ⚠️ Failed to submit. Check your Apps Script URL and try again.
            </div>
          </div>
        )}
        {/* Report document */}
        <div ref={reportRef} style={{ maxWidth: 820, margin: "2rem auto", background: "#111", border: "1px solid #1e1e1e", borderRadius: 16, overflow: "hidden", marginBottom: "3rem" }}>
          {/* Report header */}
          <div style={{ background: "#1a3a5c", padding: "3rem 3rem 2rem" }}>
            <div style={{ fontSize: "0.7rem", letterSpacing: "0.3em", color: "#7ab3d4", textTransform: "uppercase", marginBottom: 12 }}>
              TalentPop — Audit Report
            </div>
            <h1 style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "2.2rem", margin: "0 0 0.5rem" }}>{clientName}</h1>
            <div style={{ color: "#aaccdd", fontSize: "0.88rem", display: "flex", gap: "2rem", flexWrap: "wrap" }}>
              <span>📅 {auditDate}</span>
              {consultantName && <span>👤 {consultantName}</span>}
              <span>📋 {totalAnswered()} / {totalQuestions} questions</span>
            </div>
          </div>

          {/* Overall score band */}
          {overallScore !== null && (
            <div style={{ background: "#0f2236", padding: "1.5rem 3rem", display: "flex", alignItems: "center", gap: "2rem", borderBottom: "1px solid #1e2e3e" }}>
              <div style={{ position: "relative" }}>
                <ScoreRing pct={overallScore} size={100} stroke={8} />
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, color: getScoreColor(overallScore) }}>{overallScore}%</div>
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.4rem" }}>
                  Overall: {getScoreLabel(overallScore)}
                </div>
                <div style={{ color: "#88aacc", fontSize: "0.85rem", marginTop: 4 }}>
                  Weighted score across all audit categories
                </div>
              </div>
            </div>
          )}

          <div style={{ padding: "2rem 3rem" }}>
            {/* Score summary table */}
            <h2 style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.25rem", marginBottom: "1rem", borderBottom: "1px solid #222", paddingBottom: "0.5rem" }}>
              Category Summary
            </h2>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "2rem" }}>
              <thead>
                <tr style={{ fontSize: "0.72rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  <th style={{ textAlign: "left", padding: "0.5rem 0.75rem", borderBottom: "1px solid #222" }}>Category</th>
                  <th style={{ textAlign: "center", padding: "0.5rem 0.75rem", borderBottom: "1px solid #222" }}>Answered</th>
                  <th style={{ textAlign: "center", padding: "0.5rem 0.75rem", borderBottom: "1px solid #222" }}>Weight</th>
                  <th style={{ textAlign: "center", padding: "0.5rem 0.75rem", borderBottom: "1px solid #222" }}>Score</th>
                  <th style={{ textAlign: "left", padding: "0.5rem 0.75rem", borderBottom: "1px solid #222" }}>Rating</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map(c => {
                  const s = getCategoryScore(c);
                  const done = getCategoryCompletion(c);
                  return (
                    <tr key={c.id} style={{ borderBottom: "1px solid #1a1a1a" }}>
                      <td style={{ padding: "0.85rem 0.75rem", color: "#ddd", fontWeight: 500 }}>{c.icon} {c.label}</td>
                      <td style={{ padding: "0.85rem 0.75rem", textAlign: "center", color: "#888", fontSize: "0.85rem" }}>{done}/{c.questions.length}</td>
                      <td style={{ padding: "0.85rem 0.75rem", textAlign: "center", color: "#888", fontSize: "0.85rem" }}>{c.weight}%</td>
                      <td style={{ padding: "0.85rem 0.75rem", textAlign: "center" }}>
                        {s !== null
                          ? <span style={{ color: getScoreColor(s), fontWeight: 700 }}>{s}%</span>
                          : <span style={{ color: "#444" }}>—</span>}
                      </td>
                      <td style={{ padding: "0.85rem 0.75rem" }}>
                        {s !== null
                          ? <span style={{ background: getScoreColor(s) + "22", color: getScoreColor(s), padding: "2px 10px", borderRadius: 12, fontSize: "0.78rem", fontWeight: 500 }}>{getScoreLabel(s)}</span>
                          : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Detailed findings */}
            <h2 style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.25rem", marginBottom: "1.25rem", borderBottom: "1px solid #222", paddingBottom: "0.5rem" }}>
              Detailed Findings
            </h2>
            {CATEGORIES.map(c => (
              <div key={c.id} style={{ marginBottom: "2rem" }}>
                <h3 style={{ color: c.accent, fontFamily: "'ClashDisplay-Variable', sans-serif", fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.75rem" }}>
                  {c.icon} {c.label}
                </h3>
                {c.questions.map((q, qi) => {
                  const s = scores[q.id];
                  const n = notes[q.id];
                  if (s === undefined) return null;
                  const opt = SCORE_OPTIONS.find(o => o.value === s);
                  return (
                    <div key={q.id}>
                    {q.section && (qi === 0 || c.questions[qi - 1]?.section !== q.section) && (
                      <div style={{ fontSize: "0.7rem", color: c.accent, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, margin: "1rem 0 0.4rem", paddingBottom: "0.3rem", borderBottom: `1px solid ${c.accent}33` }}>
                        {q.section}
                      </div>
                    )}
                    <div style={{ background: "#0d0d0d", border: "1px solid #1e1e1e", borderRadius: 8, padding: "0.9rem 1rem", marginBottom: "0.5rem", borderLeft: `3px solid ${opt?.color || "#333"}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                        <div style={{ color: "#ccc", fontSize: "0.875rem", flex: 1 }}>
                          <span style={{ color: "#666", fontSize: "0.72rem", marginRight: 8 }}>Q{qi + 1}</span>{q.text}
                        </div>
                        <span style={{ background: opt?.color + "22", color: opt?.color, padding: "2px 10px", borderRadius: 10, fontSize: "0.75rem", fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 }}>
                          {opt?.label} ({s}/5)
                        </span>
                      </div>
                      {n && <div style={{ marginTop: "0.5rem", color: "#888", fontSize: "0.82rem", fontStyle: "italic", borderTop: "1px solid #1a1a1a", paddingTop: "0.5rem" }}>
                        📝 {n}
                      </div>}
                    </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Footer */}
            <div style={{ marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid #1e1e1e", display: "flex", justifyContent: "space-between", color: "#555", fontSize: "0.78rem" }}>
              <span>Generated via TalentPop CX Consulting</span>
              <span>{auditDate}{consultantName ? ` · ${consultantName}` : ""}</span>
            </div>
            <div className="no-print" style={{ textAlign: "center", marginTop: "1.5rem" }}>
              <button onClick={handleReset} style={{ padding: "0.5rem 1.4rem", background: "transparent", border: "1px solid #c0392b44", color: "#c0392b", borderRadius: 8, cursor: "pointer", fontSize: "0.78rem", fontFamily: "'DM Sans', sans-serif" }}>
                Reset & Start New Audit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Confirm reset modal
  if (confirmReset) {
    return (
      <div style={{ minHeight: "100vh", background: "#0d0d0d", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ background: "#161616", border: "1px solid #333", borderRadius: 14, padding: "2.5rem", maxWidth: 400, width: "90%", textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⚠️</div>
          <div style={{ fontFamily: "'ClashDisplay-Variable', sans-serif", color: "#fff", fontSize: "1.3rem", marginBottom: "0.75rem" }}>Reset Audit?</div>
          <div style={{ color: "#888", fontSize: "0.88rem", marginBottom: "2rem", lineHeight: 1.6 }}>
            All current progress for <strong style={{ color: "#fff" }}>{clientName}</strong> will be cleared. This cannot be undone.
          </div>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
            <button onClick={() => setConfirmReset(false)} style={{ padding: "0.7rem 1.5rem", background: "transparent", border: "1px solid #333", color: "#aaa", borderRadius: 8, cursor: "pointer", fontSize: "0.9rem" }}>
              Cancel
            </button>
            <button onClick={confirmResetYes} style={{ padding: "0.7rem 1.5rem", background: "#c0392b", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontSize: "0.9rem", fontWeight: 600 }}>
              Yes, Reset
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
