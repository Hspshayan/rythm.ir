jest.mock("discord.js", () => {
  class MockMessageEmbed {
    constructor() { this.data = {}; }
    setTitle(t) { this.data.title = t; return this; }
    setColor(c) { this.data.color = c; return this; }
    setDescription(d) { this.data.description = d; return this; }
    setFooter(t, i) { this.data.footer = { text: t, icon: i }; return this; }
    setTimestamp() { return this; }
  }
  return {
    MessageEmbed: MockMessageEmbed,
    Collection: Map,
  };
});

jest.mock("../../../handlers/functions", () => ({
  onCoolDown: jest.fn().mockReturnValue(false),
  replacemsg: jest.fn((text) => text),
}));

const interactionCreate = require("../../../events/guild/interactionCreate");
const { onCoolDown, replacemsg } = require("../../../handlers/functions");

describe("events/guild/interactionCreate", () => {
  let client;
  let interaction;

  beforeEach(() => {
    jest.clearAllMocks();
    onCoolDown.mockReturnValue(false);
    replacemsg.mockImplementation((text) => text);

    client = {
      user: { id: "bot123" },
      slashCommands: new Map(),
      allEmojis: { x: "X", loading: "L" },
      settings: {
        ensure: jest.fn(),
        get: jest.fn((guildId, key) => {
          if (key === "prefix") return "+";
          if (key === "botchannel") return [];
          return {};
        }),
      },
    };

    interaction = {
      commandName: "music",
      guildId: "guild1",
      channelId: "channel1",
      member: {
        id: "user1",
        permissions: { has: jest.fn().mockReturnValue(true) },
        roles: { cache: { size: 0, some: jest.fn().mockReturnValue(false) } },
      },
      options: {
        getSubcommand: jest.fn().mockReturnValue("play"),
      },
      reply: jest.fn().mockResolvedValue(null),
      client: null,
    };
    interaction.client = client;
  });

  it("should ensure guild settings", () => {
    interactionCreate(client, interaction);
    expect(client.settings.ensure).toHaveBeenCalledWith("guild1", expect.objectContaining({
      prefix: "+",
      defaultvolume: 50,
    }));
  });

  it("should execute slash command by category + subcommand", () => {
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).toHaveBeenCalledWith(client, interaction);
  });

  it("should try normal command if subcommand lookup throws", () => {
    interaction.options.getSubcommand = jest.fn(() => {
      throw new Error("no subcommand");
    });
    interaction.commandName = "ping";
    const mockRun = jest.fn();
    client.slashCommands.set("normalping", {
      name: "ping",
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).toHaveBeenCalledWith(client, interaction);
  });

  it("should not execute when command is not found", () => {
    client.slashCommands = new Map();
    interaction.options.getSubcommand = jest.fn(() => {
      throw new Error("no subcommand");
    });
    interactionCreate(client, interaction);
    expect(interaction.reply).not.toHaveBeenCalled();
  });

  it("should reject when on cooldown", () => {
    onCoolDown.mockReturnValue(5);
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).not.toHaveBeenCalled();
    expect(interaction.reply).toHaveBeenCalled();
  });

  it("should reject when user lacks memberpermissions", () => {
    interaction.member.permissions.has = jest.fn().mockReturnValue(false);
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      memberpermissions: ["ADMINISTRATOR"],
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).not.toHaveBeenCalled();
    expect(interaction.reply).toHaveBeenCalled();
  });

  it("should reject when user lacks requiredroles", () => {
    interaction.member.roles.cache.size = 1;
    interaction.member.roles.cache.some = jest.fn().mockReturnValue(false);
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      requiredroles: ["role123"],
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).not.toHaveBeenCalled();
    expect(interaction.reply).toHaveBeenCalled();
  });

  it("should reject when not in botchannel", () => {
    client.settings.get = jest.fn((guildId, key) => {
      if (key === "botchannel") return ["otherchannel"];
      return {};
    });
    interaction.member.permissions.has = jest.fn().mockReturnValue(false);
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).not.toHaveBeenCalled();
    expect(interaction.reply).toHaveBeenCalled();
  });

  it("should allow admin in restricted botchannel", () => {
    client.settings.get = jest.fn((guildId, key) => {
      if (key === "botchannel") return ["otherchannel"];
      return {};
    });
    interaction.member.permissions.has = jest.fn().mockReturnValue(true);
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).toHaveBeenCalled();
  });

  it("should execute without cooldown check if no cooldown", () => {
    onCoolDown.mockReturnValue(false);
    const mockRun = jest.fn();
    client.slashCommands.set("musicplay", {
      name: "play",
      run: mockRun,
    });
    interactionCreate(client, interaction);
    expect(mockRun).toHaveBeenCalled();
  });
});
