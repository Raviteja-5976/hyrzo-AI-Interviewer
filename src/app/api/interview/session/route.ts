import { NextRequest, NextResponse } from "next/server";
import { getRedisClient } from "@/utils/redis";
import { createAdminClient } from "@/utils/supabase/admin";

/**
 * API Endpoint to manage in-progress interview session caching in Redis
 * and synchronization to Supabase upon interruption or completion.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      interviewId, 
      status, 
      currentQuestionIndex, 
      calculatedReport,
      transcript,
      vocalDurationSeconds,
      creditsConsumed,
      flushToSupabase 
    } = body;

    if (!interviewId) {
      return NextResponse.json({ error: "Missing interviewId" }, { status: 400 });
    }

    const redisKey = `hyrzo:interview:${interviewId}`;
    const redis = getRedisClient();

    // Cache the active session telemetry state in Redis (TTL: 2 hours = 7200 seconds)
    const sessionState = {
      interviewId,
      status: status || "in_progress",
      currentQuestionIndex: currentQuestionIndex || 0,
      transcript: transcript || [],
      vocalDurationSeconds: vocalDurationSeconds || 0,
      creditsConsumed: creditsConsumed || 0,
      calculatedReport: calculatedReport || null,
      updatedAt: new Date().toISOString()
    };

    await redis.set(redisKey, JSON.stringify(sessionState), 7200);

    // If session is completed/interrupted, or client requests direct database sync
    if (flushToSupabase || status === "completed" || status === "failed") {
      const supabase = createAdminClient();

      // If we have a report, extract its metrics; otherwise compute mock defaults based on transcript length
      const report = calculatedReport || {};
      
      const updatePayload: any = {
        status: status || "completed",
        vocal_duration_seconds: vocalDurationSeconds || report.vocal_duration_seconds || 0,
        credits_consumed: creditsConsumed || 0,
        interview_transcript: transcript || report.interview_transcript || []
      };

      if (report && Object.keys(report).length > 0) {
        updatePayload.total_score = report.total_score || 0;
        updatePayload.fluency_score = report.fluency_score || 0;
        updatePayload.accuracy_score = report.accuracy_score || 0;
        updatePayload.confidence_score = report.confidence_score || 0;
        updatePayload.coding_score = report.coding_score || 0;
        updatePayload.text_score = report.text_score || 0;
        updatePayload.calculated_wpm = report.calculated_wpm || 0;
        updatePayload.filler_word_density = report.filler_word_density || 0;
        updatePayload.awkward_pauses_count = report.awkward_pauses_count || 0;
        updatePayload.average_enunciation_confidence = report.average_enunciation_confidence || null;
        updatePayload.ai_feedback = report.ai_feedback || {};
      }

      const { data, error } = await supabase
        .from("interviews")
        .update(updatePayload)
        .eq("id", interviewId)
        .select();

      if (error) {
        console.error("Supabase Sync Error:", error);
        return NextResponse.json({ 
          message: "Saved in Redis, but Supabase sync failed.", 
          error: error.message,
          cachedInRedis: true 
        }, { status: 500 });
      }

      // Clean up Redis cache since it has successfully synced to database
      await redis.del(redisKey);

      return NextResponse.json({ 
        message: "Session successfully synchronized and closed.", 
        synced: true, 
        data 
      });
    }

    return NextResponse.json({ 
      message: "Session state successfully cached in Redis.", 
      cached: true 
    });
  } catch (err: any) {
    console.error("API session cache endpoint error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const interviewId = searchParams.get("interviewId");

    if (!interviewId) {
      return NextResponse.json({ error: "Missing interviewId parameter" }, { status: 400 });
    }

    const redisKey = `hyrzo:interview:${interviewId}`;
    const redis = getRedisClient();

    const cachedData = await redis.get(redisKey);
    if (!cachedData) {
      return NextResponse.json({ error: "No active session found in Redis" }, { status: 404 });
    }

    return NextResponse.json({ 
      found: true, 
      session: JSON.parse(cachedData) 
    });
  } catch (err: any) {
    console.error("GET session cache endpoint error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
