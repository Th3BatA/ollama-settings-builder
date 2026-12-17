// Turns a set of choices into the commands that save them for Ollama, and the commands that undo them.
function buildOllama(v) {
  const env = [];
  const add = (k, x) => { if (x !== '' && x != null) env.push([k, String(x)]); };
  const docker = v.os === 'docker';

  let error = '';
  if (v.dir) {
    const unix = /^\/[^'"`$\\%\r\n]+$/, win = /^[A-Za-z]:\\[^'"`$%*?<>|\r\n]+$/;
    const good = v.os === 'win' ? win.test(v.dir) : docker ? unix.test(v.dir) || win.test(v.dir) : unix.test(v.dir);
    if (!good) error = v.os === 'win'
      ? 'Use a full path that starts with a drive letter, such as D:\\ollama\\models, without quotes or % signs.'
      : 'Use a full path that starts with /, without quotes, ~, $ or % signs.';
    if (docker && v.dir.slice(2).includes(':')) error = 'Docker needs a folder path without a colon after the drive letter.';
  }

  add('OLLAMA_CONTEXT_LENGTH', v.ctx);
  add('OLLAMA_KEEP_ALIVE', v.keep);
  add('OLLAMA_KV_CACHE_TYPE', v.kv);
  add('OLLAMA_NUM_PARALLEL', v.par);
  add('OLLAMA_MAX_LOADED_MODELS', v.max);
  if (!docker) add('OLLAMA_MODELS', v.dir);
  if (v.lan && !docker) add('OLLAMA_HOST', '0.0.0.0:11434');
  if (v.ext) add('OLLAMA_ORIGINS', 'chrome-extension://*,moz-extension://*,safari-web-extension://*');
  if (v.nocloud) add('OLLAMA_NO_CLOUD', '1');

  const where = { mac: 'Paste into Terminal', win: 'Paste into PowerShell', linux: 'Paste into a terminal', docker: 'Paste into a terminal' }[v.os];
  if (error) return { ok: false, error, where, cmd: 'Fix the model folder first.', undo: 'Nothing to undo yet.', steps: [], notes: [] };
  if (!env.length && !docker) return { ok: false, error: '', where, cmd: 'Pick at least one setting.', undo: 'Nothing to undo yet.', steps: [], notes: [] };

  let cmd, undo, steps, undoNote = 'Then quit Ollama and open it again.';
  const notes = [];
  if (v.os === 'mac') {
    cmd = env.map(([k, x]) => `launchctl setenv ${k} '${x}'`).join('\n');
    undo = env.map(([k]) => `launchctl unsetenv ${k}`).join('\n');
    steps = ['Run the commands.', 'Quit Ollama from its menu bar icon, then open it again.'];
    notes.push('macOS forgets these when you restart or log out. Run them again afterwards, before you open Ollama.');
  } else if (v.os === 'win') {
    cmd = env.map(([k, x]) => `[Environment]::SetEnvironmentVariable('${k}', '${x}', 'User')`).join('\n');
    undo = env.map(([k]) => `[Environment]::SetEnvironmentVariable('${k}', $null, 'User')`).join('\n');
    steps = ['Run the commands. They apply to your Windows account only.', 'Quit Ollama from its icon near the clock.', 'Start Ollama again from the Start menu, not from the same PowerShell window.'];
  } else if (v.os === 'linux') {
    const f = '/etc/systemd/system/ollama.service.d/settings-builder.conf';
    const go = 'sudo systemctl daemon-reload\nsudo systemctl restart ollama';
    cmd = `sudo mkdir -p /etc/systemd/system/ollama.service.d\nsudo tee ${f} >/dev/null <<'EOF'\n[Service]\n${env.map(([k, x]) => `Environment="${k}=${x}"`).join('\n')}\nEOF\n${go}`;
    undo = `sudo rm ${f}\n${go}`;
    undoNote = '';
    steps = ['Run the commands. The last line restarts Ollama for you.'];
    notes.push(`For Ollama installed with its official script. The settings go in their own file (${f.split('/').pop()}), so changes you made with "systemctl edit" are kept. Where both set the same thing, this file wins over that one.`);
    if (v.dir) notes.push(`Before you run these, create the folder and give the ollama user access, or the service may not start: sudo mkdir -p '${v.dir}' && sudo chown -R ollama:ollama '${v.dir}'. This changes who owns everything inside, so use a folder that holds only models.`);
  } else {
    const port = v.lan ? '11434:11434' : '127.0.0.1:11434:11434';
    const vol = v.dir ? `'${v.dir}:/root/.ollama'` : 'ollama:/root/.ollama';
    cmd = `docker run -d -v ${vol} -p ${port}${env.map(([k, x]) => ` -e '${k}=${x}'`).join('')} --name ollama ollama/ollama`;
    undo = 'docker rm -f ollama';
    undoNote = 'Then start it again without the settings you no longer want.';
    steps = ['If you already have a container called ollama, check its models are in a volume or folder, then remove it with: docker rm -f ollama', 'Run the command.'];
    notes.push('This runs on the CPU. For an NVIDIA card, install the NVIDIA Container Toolkit and add --gpus=all after "docker run -d". On Windows, paste it into PowerShell.');
  }

  const ctx = +v.ctx, par = +v.par;
  if (ctx && par > 1) notes.push(`${par} requests at ${ctx.toLocaleString('en-US')} tokens each means memory for ${(ctx * par).toLocaleString('en-US')} tokens in total.`);
  if (v.lan) notes.push('Ollama has no password on your own network. Anyone connected to it can use your models, so only do this on a network you trust and never forward port 11434 on your router.');
  if (v.ext) notes.push('This lets any extension in your browser talk to Ollama, not only the one you had in mind.');
  if ((v.os === 'mac' || v.os === 'win') && (v.ctx || v.dir || v.lan || v.ext)) notes.push("If nothing changes, look in the Ollama app's own Settings. Choices made there replace the same settings here.");
  return { ok: true, error: '', where, cmd, undo, undoNote, steps, notes };
}
if (typeof module !== 'undefined') module.exports = buildOllama;
