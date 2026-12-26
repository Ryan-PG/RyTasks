import { archiveNotes } from "./scripts/notes";
import { defineConfig } from "vite";
import { load } from "./scripts/data";
export default defineConfig(({ mode }) => ({
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/data/**",
        "**/demo/**",
        "**/generated/**",
        "**/inbox/**",
        "**/tests/fixtures/**",
      ],
    },
  },
  plugins: [
    {
      name: "meeting-data",
      configureServer(server) {
        server.watcher.on("all", (_, file) => {
          if (/[\\/](data|demo)[\\/].*\.(json|md)$/.test(file)) {
            const mod = server.moduleGraph.getModuleById("\0virtual:team");
            if (mod) server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: "full-reload" });
          }
        });
      },
      resolveId(id) {
        if (id === "virtual:team") return "\0" + id;
      },
      load(id) {
        if (id !== "\0virtual:team") return;
        const demo = mode === "demo";
        const { people, meetings, paths } = load(demo ? "demo" : "data");
        const { notes, standalone } = archiveNotes(
          demo ? "demo" : "data",
          paths,
        );
        return (
          "export default " +
          JSON.stringify({
            demo,
            people: people.map(({ id, name, role }) => ({ id, name, role })),
            meetings: [...meetings, ...standalone],
            notes,
          })
        );
      },
    },
  ],
}));
