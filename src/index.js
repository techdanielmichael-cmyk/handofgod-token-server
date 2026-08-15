import { RtcTokenBuilder, RtcRole } from "agora-token";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const channelName = url.searchParams.get("channel");
    const uid = url.searchParams.get("uid") || "0";
    const role = url.searchParams.get("role") || "publisher";

    if (!channelName) {
      return new Response(
        JSON.stringify({ error: "Missing 'channel' parameter" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const appId = env.AGORA_APP_ID;
    const appCertificate = env.AGORA_APP_CERTIFICATE;

    if (!appId || !appCertificate) {
      return new Response(
        JSON.stringify({ error: "Server not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const rtcRole = role === "audience" ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;

    const expireSeconds = 3600; // token valid for 1 hour
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expireSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      parseInt(uid),
      rtcRole,
      privilegeExpiredTs,
      privilegeExpiredTs
    );

    return new Response(
      JSON.stringify({ token: token }),
      { headers: { "Content-Type": "application/json" } }
    );
  }
};

