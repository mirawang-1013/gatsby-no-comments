jest.mock(`fs`, () => {
  const fs = jest.requireActual(`fs`)
  return {
    ...fs,
    readFileSync: jest.fn(file => `${file}::file`),
  }
})
jest.mock(`gatsby-cli/lib/reporter`, () => {
  return {
    panic: jest.fn(),
    info: jest.fn(),
  }
})
jest.mock(`@expo/devcert`, () => {
  return {
    certificateFor: jest.fn(),
  }
})

import { certificateFor as getDevCert } from "@expo/devcert"
import reporter from "gatsby-cli/lib/reporter"
import { getSslCert, IGetSslCertArgs } from "../get-ssl-cert"

describe(`gets ssl certs`, () => {
  beforeEach(() => {
    
    reporter.panic.mockClear()
    
    reporter.info.mockClear()
    
    getDevCert.mockClear()
  })

  describe(`Custom SSL certificate`, () => {
    it.each([
      { name: ``, directory: ``, certFile: `foo` },
      { name: ``, directory: ``, keyFile: `bar` },
    ])(
      `panic if cert and key are not both included`,
      (args: IGetSslCertArgs): void => {
        getSslCert(args)

        
        expect(reporter.panic.mock.calls).toMatchSnapshot()
      }
    )

    it(`loads a cert relative to a directory`, () => {
      expect(
        getSslCert({
          name: `mock-cert`,
          certFile: `foo.crt`,
          keyFile: `foo.key`,
          directory: `/app/directory`,
        })
      ).resolves.toMatchSnapshot()
    })
    it(`loads a cert from absolute paths`, () => {
      expect(
        getSslCert({
          name: `mock-cert`,
          certFile: `/foo.crt`,
          keyFile: `/foo.key`,
          directory: `/app/directory`,
        })
      ).resolves.toMatchSnapshot()
    })
  })
  describe(`automatic SSL certificate`, () => {
    it(`sets up dev cert`, () => {
      getSslCert({ name: `mock-cert`, directory: `` })
      expect(getDevCert).toBeCalledWith(`mock-cert`, {
        getCaPath: true,
        skipCertutilInstall: false,
        ui: {
          getWindowsEncryptionPassword: expect.any(Function),
        },
      })

      
      expect(reporter.info.mock.calls).toMatchSnapshot()
    })
    it(`panics if certificate can't be created`, () => {
      
      getDevCert.mockImplementation(() => {
        throw new Error(`mock error message`)
      })
      getSslCert({ name: `mock-cert`, directory: `` })
      
      expect(reporter.panic.mock.calls).toMatchSnapshot()
    })
  })
})
