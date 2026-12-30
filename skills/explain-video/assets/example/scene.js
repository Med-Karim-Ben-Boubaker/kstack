// Units: 60 px. The frame is 32 x 18; the title takes the top 2.5. Reference: references/kit.md
const { T, thing, code, wire, reserve, show, send, lines, pulse, title } = kit;

thing("page", { shape: "browser", at: [1.5, 4.2], size: [6, 4.2], label: "page" });
thing("server", { shape: "server", at: [13, 4.2], size: [3.2, 4.2], label: "server" });
thing("db", { shape: "database", at: [26.5, 4.2], size: [3.4, 4.2], label: "database" });
thing("cache", { shape: "machine", at: [26, 11.5], size: [4.4, 3.4], label: "cache", icon: "zap", tone: "data" });
code("read", { at: [1.5, 11], size: [15.5, 5.4], paint: { cache: "data", db: "system" } });
wire("ask", "page", "server");
wire("query", "server", "db", { tone: "system" });
wire("peek", "server", "cache", { tone: "data" });

title(-0.6, "Cache", "keep the answer nearby");
reserve(-0.6, ["db", "cache"]);
show(-0.6, ["page", "server"]);
show(T("s1", "asks"), "ask");
send(T("s1", "row"), "id 42", "ask");
show(T("s1", "database"), ["db", "query"]);
show(T("s2"), "read");
show(T("s2", "looks"), ["cache", "peek"]);
lines(T("s2", "cache"), "read", 1);
lines(T("s3", "reads"), "read", 3);
send(T("s3", "reads"), "row 42", "query", { tone: "system", back: true });
lines(T("s3", "leaves"), "read", 4);
send(T("s3", "copy"), "row 42", "peek");
pulse(T("s3", "next"), "cache");
