# Env Manager

Manage environment variables across projects.

## Setup

```bash
npm install
```

## Usage

```bash
# Save current .env as profile
envman init production

# List profiles
envman list

# Show profile
envman show production

# Apply profile to current directory
envman apply production

# Export profile
envman export production -o prod.env
```

## License

MIT
