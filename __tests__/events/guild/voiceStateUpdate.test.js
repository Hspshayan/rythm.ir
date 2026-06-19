const voiceStateUpdate = require("../../../events/guild/voiceStateUpdate");

describe("events/guild/voiceStateUpdate", () => {
  let client;

  beforeEach(() => {
    client = {};
  });

  it("should handle user joining a voice channel (non-stage) with state change", async () => {
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: null,
    };
    const newState = {
      streaming: true, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_VOICE" },
      guild: { me: { voice: { suppress: false } } },
    };
    const result = await voiceStateUpdate(client, oldState, newState);
    expect(result).toBeUndefined();
  });

  it("should unsuppress bot when joining GUILD_STAGE_VOICE with state change", async () => {
    const setSuppressed = jest.fn().mockResolvedValue(undefined);
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: null,
    };
    const newState = {
      streaming: true, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_STAGE_VOICE" },
      guild: { me: { voice: { suppress: true, setSuppressed } } },
    };
    await voiceStateUpdate(client, oldState, newState);
    expect(setSuppressed).toHaveBeenCalledWith(false);
  });

  it("should not enter join branch without a state change", async () => {
    const setSuppressed = jest.fn().mockResolvedValue(undefined);
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: null,
    };
    const newState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_STAGE_VOICE" },
      guild: { me: { voice: { suppress: true, setSuppressed } } },
    };
    await voiceStateUpdate(client, oldState, newState);
    expect(setSuppressed).not.toHaveBeenCalled();
  });

  it("should not unsuppress if already not suppressed on join", async () => {
    const setSuppressed = jest.fn().mockResolvedValue(undefined);
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: null,
    };
    const newState = {
      streaming: true, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_STAGE_VOICE" },
      guild: { me: { voice: { suppress: false, setSuppressed } } },
    };
    await voiceStateUpdate(client, oldState, newState);
    expect(setSuppressed).not.toHaveBeenCalled();
  });

  it("should handle user leaving a voice channel", async () => {
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
    };
    const newState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: null,
    };
    const result = await voiceStateUpdate(client, oldState, newState);
    expect(result).toBeUndefined();
  });

  it("should handle user switching voice channels (non-stage)", async () => {
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
    };
    const newState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch2",
      channel: { type: "GUILD_VOICE" },
      guild: { me: { voice: { suppress: false } } },
    };
    const result = await voiceStateUpdate(client, oldState, newState);
    expect(result).toBeUndefined();
  });

  it("should unsuppress bot when switching to GUILD_STAGE_VOICE", async () => {
    const setSuppressed = jest.fn().mockResolvedValue(undefined);
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
    };
    const newState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch2",
      channel: { type: "GUILD_STAGE_VOICE" },
      guild: { me: { voice: { suppress: true, setSuppressed } } },
    };
    await voiceStateUpdate(client, oldState, newState);
    expect(setSuppressed).toHaveBeenCalledWith(false);
  });

  it("should handle setSuppressed failure gracefully on join", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const setSuppressed = jest.fn().mockRejectedValue(new Error("fail"));
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: null,
    };
    const newState = {
      streaming: true, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_STAGE_VOICE" },
      guild: { me: { voice: { suppress: true, setSuppressed } } },
    };
    await voiceStateUpdate(client, oldState, newState);
    expect(setSuppressed).toHaveBeenCalledWith(false);
    consoleSpy.mockRestore();
  });

  it("should handle setSuppressed failure gracefully on channel switch", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const setSuppressed = jest.fn().mockRejectedValue(new Error("fail"));
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
    };
    const newState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch2",
      channel: { type: "GUILD_STAGE_VOICE" },
      guild: { me: { voice: { suppress: true, setSuppressed } } },
    };
    await voiceStateUpdate(client, oldState, newState);
    expect(setSuppressed).toHaveBeenCalledWith(false);
    consoleSpy.mockRestore();
  });

  it("should handle serverDeaf state change with both channels set", async () => {
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
    };
    const newState = {
      streaming: false, serverDeaf: true, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_VOICE" },
      guild: { me: { voice: { suppress: false } } },
    };
    const result = await voiceStateUpdate(client, oldState, newState);
    expect(result).toBeUndefined();
  });

  it("should handle selfMute state change with both channels set", async () => {
    const oldState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: false, selfVideo: false,
      channelId: "ch1",
    };
    const newState = {
      streaming: false, serverDeaf: false, serverMute: false,
      selfDeaf: false, selfMute: true, selfVideo: false,
      channelId: "ch1",
      channel: { type: "GUILD_VOICE" },
      guild: { me: { voice: { suppress: false } } },
    };
    const result = await voiceStateUpdate(client, oldState, newState);
    expect(result).toBeUndefined();
  });
});
