# Contributing to TerraVision

We welcome contributions! Here's how to get started.

## Code of Conduct

Be respectful, inclusive, and professional.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/terravision.git`
3. Create a feature branch: `git checkout -b feature/your-feature`
4. Make your changes
5. Push to your branch: `git push origin feature/your-feature`
6. Open a Pull Request

## Development Setup

See [DEVELOPMENT.md](DEVELOPMENT.md) for setup instructions.

## Code Style

### Backend (Python)
- Follow PEP 8
- Use type hints
- Add docstrings to functions
- Run `black` for formatting
- Run `pylint` for linting

### Frontend (TypeScript/React)
- Use ESLint: `npm run lint`
- Use Prettier: `npm run format`
- Follow React best practices
- Add TypeScript types for all functions
- Use functional components with hooks

## Commit Messages

- Use clear, descriptive messages
- Start with a verb: "Add", "Fix", "Update", "Remove"
- Example: "Add NDVI calculation to AI analyzer"

## Pull Request Process

1. Ensure all tests pass
2. Update documentation if needed
3. Add yourself to CONTRIBUTORS.md
4. Wait for code review
5. Merge when approved

## Areas for Contribution

### Backend
- [ ] Complete Google Earth Engine integration
- [ ] Implement Sentinel Hub API calls
- [ ] Add comprehensive change detection algorithms
- [ ] Build PDF report generation
- [ ] Add more tests and coverage

### Frontend
- [ ] Complete map interface with Leaflet
- [ ] Implement image comparison UI (side-by-side, swipe, timeline)
- [ ] Build authentication forms
- [ ] Create dashboard with saved comparisons
- [ ] Add data visualization charts
- [ ] Improve animations and UX

### DevOps
- [ ] Improve Docker configuration
- [ ] Set up CI/CD pipeline
- [ ] Add deployment guides
- [ ] Performance optimization

## Reporting Issues

Use GitHub Issues with:
- Clear title
- Description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

## Questions?

Open a Discussion on GitHub or reach out on email.

Thank you for contributing! 🙏
