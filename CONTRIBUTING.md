# Contributing

Thank you for helping. Scenes, fixes and better words are all welcome.

## Set up

Install [Blood](https://blood-lang.org) 0.0.28. On macOS or Linux:

```sh
curl -fsSL https://blood-lang.org/install.sh -o /tmp/blood.sh && sh /tmp/blood.sh
git clone https://github.com/Abaans/liquid-blood && cd liquid-blood
blood build liquid.cli.main --opt 1 --lto thin -o build/liquid-blood
```

`scripts/app.sh` makes the demo app on macOS. It needs the Xcode command line tools.

## Change the code

[AGENTS.md](AGENTS.md) lists the folders and the commands to run before you finish. It is written for agents and works for humans too.

Keep pull requests to one subject. Say what was wrong, what you changed, and how you know it works. When a picture changes, show it before and after.

## Report a problem

Open an issue. For a drawing problem, include the scene.
