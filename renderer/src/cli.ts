import { renderChart } from "./chart.js";
import { parseArgs } from "node:util";
import { renderDeck, type MarpFormat } from "./rendering.js";

const usage = "Usage: render [--source FILE] [--output-dir DIR] [pdf png html pptx] | chart SPEC [DATA [OUTPUT]]";

async function main([command, ...args]: string[]) {
  const workspace = process.cwd();
  if (command === "render") {
    const { values, positionals } = parseArgs({
      args, allowPositionals: true,
      options: { source: { type: "string" }, "output-dir": { type: "string" } },
    });
    return renderDeck(workspace, {
      source: values.source ?? "slides/presentation.md",
      theme: "slides/theme.css",
      output_dir: values["output-dir"],
      formats: positionals.length ? positionals as MarpFormat[] : undefined,
    });
  }
  if (command === "chart" && args.length >= 1 && args.length <= 3) {
    const [spec, data, output] = args;
    return renderChart(workspace, { spec, data, output });
  }
  throw new Error(usage);
}

main(process.argv.slice(2)).then(
  result => console.log(JSON.stringify(result)),
  error => {
    console.error(error.message);
    process.exitCode = 1;
  }
);
